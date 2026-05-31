#!/usr/bin/env bash
# One-shot: initialize git and push this project to your Golf_27 repo.
# 1. First create an EMPTY repo named Golf_27 at https://github.com/new
#    (no README, no .gitignore, no license — keep it empty).
# 2. Then run this script from inside the golf-trip folder:  bash setup.sh
set -e

# ↓↓↓ change only if your GitHub username is different ↓↓↓
GITHUB_USER="jglfr-oss"
REPO="Golf_27"

git init
git add .
git commit -m "Golf trip 2027 planner + vote"
git branch -M main
git remote add origin "https://github.com/${GITHUB_USER}/${REPO}.git"
git push -u origin main

echo ""
echo "✅ Pushed to https://github.com/${GITHUB_USER}/${REPO}"
echo "Next: import the repo at https://vercel.com/new (it auto-detects Vite),"
echo "then add a KV store + the RESEND_API_KEY env var. See README.md."
