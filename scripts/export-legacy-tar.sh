#!/usr/bin/env bash
# Export an image as a pre-Docker-25 "legacy" docker-archive tar.
#
# Docker >= 25 (containerd image store) always writes an OCI layout from
# `docker save` (`index.json` + `oci-layout` + `blobs/sha256/...`). NAS boxes
# like QNAP Container Station reject that with "Invalid File Format"; they only
# understand the old layout: top-level `manifest.json`, `repositories`,
# `<config>.json` and uncompressed `<layerid>/layer.tar` entries.
#
# Usage: scripts/export-legacy-tar.sh [image:tag] [output.tar]
set -euo pipefail

image="${1:-iris:2.0.0}"
out="${2:-${image%:*}-${image#*:}-legacy.tar}"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

docker save "$image" -o "$tmp/oci.tar"
tar -xf "$tmp/oci.tar" -C "$tmp"

python3 - "$tmp" "$out" "$image" <<'PY'
import gzip, json, os, shutil, sys, tarfile

src, out, tag = sys.argv[1:4]
repo, _, tag_name = tag.rpartition(":")
work = os.path.join(src, "legacy")
os.makedirs(work)


def blob(desc):
    return json.load(open(os.path.join(src, "blobs/sha256", desc["digest"].split(":")[1])))


def image_manifest(desc, depth=0):
    """Descend nested OCI indexes (attestation manifests) to the image manifest."""
    doc = blob(desc)
    if "config" in doc:
        return doc
    if depth > 3:
        sys.exit("error: manifest nesting too deep")
    for m in doc["manifests"]:
        if m.get("platform", {}).get("architecture") in (None, "amd64", "unknown") and (
            "attestation" not in str(m.get("annotations", {}))
        ):
            return image_manifest(m, depth + 1)
    sys.exit("error: no image manifest found")


manifest = image_manifest(json.load(open(os.path.join(src, "index.json")))["manifests"][0])
config_hex = manifest["config"]["digest"].split(":")[1]
shutil.copy(
    os.path.join(src, "blobs/sha256", config_hex), os.path.join(work, config_hex + ".json")
)

layers = []
for layer in manifest["layers"]:
    hexd = layer["digest"].split(":")[1]
    path = os.path.join(work, hexd)
    os.makedirs(path)
    source = os.path.join(src, "blobs/sha256", hexd)
    if layer["mediaType"].endswith("gzip"):
        with gzip.open(source, "rb") as f, open(os.path.join(path, "layer.tar"), "wb") as o:
            shutil.copyfileobj(f, o)
    elif layer["mediaType"].endswith("tar"):
        shutil.copy(source, os.path.join(path, "layer.tar"))
    else:
        sys.exit(f"error: unsupported layer mediaType {layer['mediaType']}")
    layers.append(f"{hexd}/layer.tar")

json.dump(
    [{"Config": config_hex + ".json", "RepoTags": [tag], "Layers": layers}],
    open(os.path.join(work, "manifest.json"), "w"),
)
json.dump({repo: {tag_name: config_hex}}, open(os.path.join(work, "repositories"), "w"))

with tarfile.open(out, "w") as tar:
    for root, _, files in os.walk(work):
        for name in files:
            path = os.path.join(root, name)
            tar.add(path, arcname=os.path.relpath(path, work))
print(f"wrote {out} ({len(layers)} layers)")
PY

echo "load on the target with: docker load -i $(basename "$out")"
