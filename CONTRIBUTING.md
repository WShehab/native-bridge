# Contributing

Thanks for taking the time to contribute.

## Before You Start

- Check existing issues before opening a new one
- For major changes, open an issue first to discuss what you want to change
- Keep pull requests focused on a single change

## Reporting Bugs

Use the bug report template when opening an issue. Include:

- Your OS and browser version
- Steps to reproduce
- What you expected vs what happened
- The contents of `native_bridge.log` if relevant

## Pull Requests

1. Fork the repo and create a branch from `main`
2. Make your changes
3. Test on at least one platform before submitting
4. Write a clear description of what the PR does and why

## Code Style

- Python: follow PEP 8, no external dependencies outside the standard library
- JavaScript: plain ES6+, no frameworks, no build step required
- No comments in production code unless something is genuinely non-obvious

## Commit Messages

Use short, lowercase imperative messages:

```
fix: reconnect loop not clearing timer
feat: add close_window command
refactor: split message parsing into its own function
```
