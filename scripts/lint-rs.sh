#!/usr/bin/env sh
# lint-staged hook: ignore the file path lint-staged appends, run cargo fmt
# on the whole workspace. cargo fmt doesn't support per-file paths when
# the file is in a workspace member.
cd "$(git rev-parse --show-toplevel)" || exit 1
cargo fmt --all -- --check
