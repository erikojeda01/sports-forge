
## Auto-push rule
After ANY code change, always run without asking:
1. npx tsc --noEmit (fix errors if any)
2. git add -A
3. git commit -m "<short description>"
4. git push origin main
If push fails from lock files, rm -f .git/HEAD.lock .git/index.lock and retry.
Never ask — just push.
