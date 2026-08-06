# Linting and Code Quality

This project uses modern linting tools to ensure code quality and consistency.

## Tools

### ESLint
Modern JavaScript/TypeScript linter with full TypeScript type-checking support.

**Configuration:** `eslint.config.mjs` (Flat Config format)

Features:
- Type-aware linting with TypeScript ESLint
- Automatic fixing of many issues
- Consistent code style enforcement
- Prettier integration for formatting

### Prettier
Opinionated code formatter for consistent style.

**Configuration:** `.prettierrc`

### EditorConfig
Editor-agnostic configuration for basic formatting rules.

**Configuration:** `.editorconfig`

## Usage

### Run linting checks
```bash
npm run lint
```

### Auto-fix linting issues
```bash
npm run lint:fix
```

### Format code with Prettier
```bash
npm run format
```

### Check formatting
```bash
npm run format:check
```

## IDE Integration

### VS Code
Install these extensions:
- ESLint (`dbaeumer.vscode-eslint`)
- Prettier (`esbenp.prettier-vscode`)
- EditorConfig (`editorconfig.editorconfig`)

Add to your `.vscode/settings.json`:
```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "eslint.validate": [
    "javascript",
    "javascriptreact",
    "typescript",
    "typescriptreact"
  ]
}
```

### WebStorm / IntelliJ IDEA
- ESLint and Prettier are supported out of the box
- Enable "Run eslint --fix on save" in Preferences → Languages & Frameworks → JavaScript → Code Quality Tools → ESLint
- Enable Prettier in Preferences → Languages & Frameworks → JavaScript → Prettier

## CI/CD Integration

### GitHub Actions
A GitHub Actions workflow is configured in `.github/workflows/lint.yml` that automatically runs on:
- Push to `main` or `develop` branches
- Pull requests to `main` or `develop` branches

The workflow performs:
- ESLint checks
- Prettier formatting checks
- Test suite execution

### Git Hooks
This project uses Husky for Git hooks:

#### Pre-commit Hook
Automatically runs `lint-staged` before each commit, which:
- Runs ESLint with auto-fix on staged TypeScript/JavaScript files
- Formats staged files with Prettier
- Only processes files that are staged for commit

#### Commit Message Hook
Validates commit messages follow the Conventional Commits format:
- Format: `<type>[optional scope]: <description>`
- Valid types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`
- Examples:
  - `feat: add user authentication`
  - `fix(api): resolve null pointer exception`
  - `docs: update README with new instructions`

To bypass hooks (not recommended):
```bash
git commit --no-verify
```

### Manual CI Commands
Add these checks to your CI pipeline:

```yaml
- name: Lint
  run: npm run lint

- name: Format check
  run: npm run format:check
```

## Configuration Details

### ESLint Rules
- **Recommended TypeScript rules** - Strict type checking
- **Stylistic rules** - Consistent code style
- **Unused variables** - Must be prefixed with `_` if intentionally unused
- **Type imports** - Enforces `type` keyword for type-only imports
- **Prettier integration** - Formatting issues reported as lint errors

### Ignored Patterns
The following are automatically ignored:
- `dist/` - Build output
- `node_modules/` - Dependencies
- `src/gen/` - Generated protobuf code
- `coverage/` - Test coverage reports
- `*.config.js` - Configuration files

## Troubleshooting

### "Parsing error: file not found by project service"
This means the file isn't included in `tsconfig.json`. Either add it to the `include` array or exclude it from linting in `eslint.config.mjs`.

### Type errors in tests
Make sure test files are included in your TypeScript configuration and Jest types are installed.

### Conflicting rules
If ESLint and Prettier conflict, check that `eslint-config-prettier` is loaded last in the ESLint config.
