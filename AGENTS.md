<laravel-boost-guidelines>
=== .ai/serversideup rules ===

# Docker (serversideup/php)

- This project runs in Docker with the `serversideup/php` image, FrankenPHP variant (Caddy + PHP, classic mode), in both the `development` and `production` targets. The application container is the `app` service in `compose.yaml`; the image is built from `.docker/runtime/8.5/Dockerfile`, with the project root as the build context.
- There is no wrapper script and no Laravel Sail. You MUST run every PHP, Artisan, Composer, Node and `vendor/bin` command inside the `app` container with `docker compose exec app`. Examples:
    - Artisan: `php artisan migrate`
    - Composer: `docker compose exec app composer install`
    - Node: `docker compose exec app npm run dev`
    - Vendor binaries: `docker compose exec app vendor/bin/pest`
- Start the services with `docker compose up -d --wait` and stop them with `docker compose stop`. After changing the Dockerfile, rebuild with `docker compose up -d --build --wait`.
- The Dockerfile is multi-stage: `base` (the `serversideup/php` image, the PHP extensions, the `pt_BR.UTF-8` locale and the `America/Sao_Paulo` timezone), `development` (built from `base` and used by `compose.yaml`, adding xdebug, Node, the Playwright dependencies and the `www-data` UID/GID of the host) and `production` (built from `base`, the last stage and the default target). Put anything both targets need in `base`, so the image tag and the PHP extension list stay in one place. The FrankenPHP PHP is thread-safe (ZTS), so any new extension must be thread-safe too. Never add Node, npm, xdebug, `require-dev` packages or frontend build steps to the `production` target: the production image serves the frontend assets committed in `public/`.
- Inside the container the web server listens on port 8080; on the host it is exposed on `APP_PORT`.
- Regenerate the AI guidelines and skills with `php artisan boost:update`. Do not run `boost:install`: it resets `"sail": true` in `boost.json`, which this project uses as the Docker command prefix, and rewrites the MCP configuration.

=== foundation rules ===

# Laravel Boost Guidelines

## Foundational Context

This application is a Laravel application running on PHP 8.5. Always use the APIs that match the installed major version of each package — do not assume a version.

Before relying on a package's API, confirm its installed version:
- PHP packages: run `docker compose exec app composer show --direct` to list direct dependencies with versions, or `docker compose exec app composer show <vendor/package>` for a single package.
- JS packages: check `package.json` for the installed versions.

## Skills Activation

This project has domain-specific skills available in `**/skills/**`. You MUST activate the relevant skill whenever you work in that domain — don't wait until you're stuck.

## Conventions

- You must follow all existing code conventions used in this application. When creating or editing a file, check sibling files for the correct structure, approach, and naming.
- Use descriptive names for variables and methods. For example, `isRegisteredForDiscounts`, not `discount()`.
- Check for existing components to reuse before writing a new one.

## Verification Scripts

- Do not create verification scripts or tinker when tests cover that functionality and prove they work. Unit and feature tests are more important.

## Application Structure & Architecture

- Stick to existing directory structure; don't create new base folders without approval.
- Do not change the application's dependencies without approval.

## Frontend Bundling

- If a frontend change doesn't show in the UI or you get a "Unable to locate file in Vite manifest" error, run `docker compose exec app npm run build` or ask the user to run `docker compose exec app npm run dev` or `docker compose exec app composer run dev`.

## Documentation Files

- You must only create documentation files if explicitly requested by the user.

=== boost rules ===

# Laravel Boost

## Tools

- Laravel Boost is an MCP server with tools designed specifically for this application. Prefer Boost tools over manual alternatives like shell commands or file reads.
- Use `database-query` to run read-only queries against the database instead of writing raw SQL in tinker.
- Use `database-schema` to inspect table structure before writing migrations or models.
- Use `get-absolute-url` to resolve the correct scheme, domain, and port for project URLs. Always use this before sharing a URL with the user.
- Use `browser-logs` to read browser logs, errors, and exceptions. Only recent logs are useful, ignore old entries.

## Searching Documentation (IMPORTANT)

- Use `search-docs` before changes that depend on Laravel ecosystem APIs, behavior, configuration, or version-specific syntax. Skip it for copy-only edits and other changes where package documentation is irrelevant. Reuse sufficient results already in context instead of searching again.
- Pass a `packages` array to scope results when you know which packages are relevant.
- Use multiple broad, topic-based queries: `['rate limiting', 'routing rate limiting', 'routing']`. Expect the most relevant results first.
- Do not add package names to queries because package info is already shared. Use `test resource table`, not `filament 4 test resource table`.

### Search Syntax

1. Use words for auto-stemmed AND logic: `rate limit` matches both "rate" AND "limit".
2. Use `"quoted phrases"` for exact position matching: `"infinite scroll"` requires adjacent words in order.
3. Combine words and phrases for mixed queries: `middleware "rate limit"`.
4. Use multiple queries for OR logic: `queries=["authentication", "middleware"]`.

## Project Rules

- This project contains committed, area-grouped rules in `.ai/rules` when that directory exists, including path-scoped framework guidelines under `.ai/rules/boost`. Before you enter plan mode or create/edit any file, you MUST first: open @.ai/rules/index.md (it maps file globs to rule files), read every rule file whose globs cover the path(s) in scope, and run `grep -rin 'keyword' .ai/rules` to catch what a path match alone misses. Do not write code until you have read and are following every matching rule. If `.ai/rules` does not exist, continue without it.

## Artisan

- Run Artisan commands directly via the command line (e.g., `php artisan route:list`). Use `php artisan list` to discover available commands and `php artisan [command] --help` to check parameters.
- Inspect routes with `php artisan route:list`. Filter with: `--method=GET`, `--name=users`, `--path=api`, `--except-vendor`, `--only-vendor`.
- Read configuration values using dot notation: `php artisan config:show app.name`, `php artisan config:show database.default`. Or read config files directly from the `config/` directory.

## Tinker

- Execute PHP in app context for debugging and testing code. Do not create models without user approval, prefer tests with factories instead. Prefer existing Artisan commands over custom tinker code.
- Always use single quotes to prevent shell expansion: `php artisan tinker --execute 'Your::code();'`
  - Double quotes for PHP strings inside: `php artisan tinker --execute 'User::where("active", true)->count();'`

=== php rules ===

# PHP

- Always use curly braces for control structures, even for single-line bodies.
- Use PHP 8 constructor property promotion: `public function __construct(public GitHub $github) { }`. Do not leave empty zero-parameter `__construct()` methods unless the constructor is private.
- Use explicit return type declarations and type hints for all method parameters: `function isAccessible(User $user, ?string $path = null): bool`
- Use TitleCase for Enum keys: `FavoritePerson`, `BestLake`, `Monthly`.
- Prefer PHPDoc blocks over inline comments. Only add inline comments for exceptionally complex logic.
- Use array shape type definitions in PHPDoc blocks.

=== deployments rules ===

# Deployment

- Laravel can be deployed using [Laravel Cloud](https://cloud.laravel.com/), which is the fastest way to deploy and scale production Laravel applications.

=== tests rules ===

# Test Enforcement

- Add or update tests for behavior and logic changes when a test provides meaningful regression coverage.
- Pure copy, styling, and layout-only changes do not require new or updated tests.
- When test coverage applies, run the affected tests and ensure they pass.
- Test the changed behavior and its important failure modes, but do not add tests beyond them.
- Read the `testing-best-practices` skill before writing tests.

=== laravel/core rules ===

# Do Things the Laravel Way

- Use `php artisan make:` commands to create new files (i.e. migrations, controllers, models, etc.). You can list available Artisan commands using `php artisan list` and check their parameters with `php artisan [command] --help`.
- If you're creating a generic PHP class, use `php artisan make:class`.
- Pass `--no-interaction` to all Artisan commands to ensure they work without user input. You should also pass the correct `--options` to ensure correct behavior.

### Model Creation

- When creating new models, create useful factories and seeders for them too. Ask the user if they need any other things, using `php artisan make:model --help` to check the available options.

## APIs & Eloquent Resources

- For APIs, default to using Eloquent API Resources and API versioning unless existing API routes do not, then you should follow existing application convention.

## URL Generation

- When generating links to other pages, prefer named routes and the `route()` function.

## Testing

- When creating models for tests, use the factories for the models. Check if the factory has custom states that can be used before manually setting up the model.
- Faker: Use methods such as `$this->faker->word()` or `fake()->randomDigit()`. Follow existing conventions whether to use `$this->faker` or `fake()`.
- When creating tests, make use of `php artisan make:test [options] {name}` to create a feature test, and pass `--unit` to create a unit test. Most tests should be feature tests.

=== pint/core rules ===

# Laravel Pint Code Formatter

- If you have modified any PHP files, you must run `docker compose exec app vendor/bin/pint --dirty --format agent` before finalizing changes to ensure your code matches the project's expected style.
- Do not run `docker compose exec app vendor/bin/pint --test --format agent`, simply run `docker compose exec app vendor/bin/pint --format agent` to fix any formatting issues.

=== pest/core rules ===

# Pest

- This project uses Pest. Create tests with `php artisan make:test --pest {name}`.
- Do not include the test suite directory in `{name}`. Use `SomeFeatureTest`, not `Feature/SomeFeatureTest`.
- Read the `testing-best-practices` skill for guidance on coverage, naming, structure, dependency isolation, and review.
- Do not delete tests or test files without approval. They are part of the application.

## Running Tests

- Run the narrowest set of tests that covers the change. Pass a file path or `--filter=testName` to `php artisan test --compact`.
- Rerun a test after each change to it.
- Run `docker compose exec app vendor/bin/pest` to call the test runner directly. It accepts the same file path and `--filter=testName` arguments.

=== agenciafmd/filament-admix/core rules ===

## Admix

Este pacote é um starter kit para ajudar desenvolvedores.
A ideia principal é facilitar os CRUDS dos recursos mais comuns em aplicações e sites.

### Features

- Usuários: cria usuários para acesso ao painel administrativo (admix).
- Auditoria: registra ações realizadas no sistema, permitindo a restauração dos dados.
- Grupos: controle de permissões automático por Resource (usuário sem grupo é administrador); nenhum pacote precisa de Policy ou config para isso.
- Organizações (opcional, `filament-admix.tenancy.enabled`): cada usuário vê só as suas organizações; administradores veem todas. Models de pacote usam o trait `BelongsToOrganization` (detalhes na skill `filament-admix-permissions`).

### Estrutura para criação de novos recursos / pacotes

Os recursos / pacotes devem seguir as seguintes instruções:
- o nome do pacote deve estar no plural, em inglês e prefixado por `local-`. Ex.: `local-articles`
- os arquivos do pacote deve estar dentro do diretório `packages/agenciafmd/`. Ex: `packages/agenciafmd/local-articles`
- o pacote será carregado pelo composer.json, usando um repositorio customizado do tipo `path` e com a opção `symlink` habilitada.
Ex.
```json
"repositories": {
    "agenciafmd/local-articles": {
        "type": "path",
        "url": "packages/agenciafmd/local-articles",
        "options": {
            "symlink": true
        }
    }
},
```

### Convenções de código

- todo arquivo PHP começa com `declare(strict_types=1);`
- classes de Model, Resource, Schema (Form), Table, Service, ServiceProvider e Pages (Create/Edit/List) são `final class`
- quando o Model utilizar mais de um trait, declare um `use` por linha (não combine em uma única linha)
- métodos que sobrescrevem método de classe pai recebem o atributo `#[Override]` (`use Override;`), tanto os do Laravel (`casts()`, `definition()`, `register()`) quanto os do Filament (`form()`, `table()`, `getPages()`, `getRelations()`, `getHeaderActions()`, `getRelationManagers()`, `getRecordRouteBindingEloquentQuery()`, `getModelLabel()`...); métodos que só implementam uma interface (ex.: os do `Plugin`) não recebem
- prefira os helpers do Laravel às classes e facades: `str($value)->slug()->toString()` no lugar de `Str::slug($value)` ou `Str::of($value)`, `collect()` no lugar de `Collection::make()`, e `today()`, `now()`, `config()`, `cache()`, `resolve()`, `view()` no lugar das facades equivalentes
- passe sempre o valor para o `str()` (`str($value)`); sem argumento ele devolve um objeto não tipado
- a exceção são as macros: registre e chame macros pela classe (`Str::macro('acronym', ...)`, `Str::acronym(...)` dentro de outra macro)
- métodos que geram valor sem receber texto continuam pela classe (`Str::random(10)`, `Str::uuid()`, `Str::ulid()`), já que não há valor para passar ao `str()`
- os arquivos de config que vieram do skeleton do Laravel (`config/cache.php`, `config/session.php`, `config/database.php`, etc.) mantêm o `Str::` original, para facilitar a comparação nos upgrades do framework

### Estrutura de arquivos

/config/local-articles.php
/database/factories/ArticleFactory.php
/database/migrations/YYYY_MM_DD_HHMMSS_create_articles_table.php
/database/seeders/ArticleSeeder.php
/lang/pt_BR/fields.php
/lang/pt_BR.json
/src/Models/Article.php
/src/Providers/ArticleServiceProvider.php
/src/Providers/CommandServiceProvider.php
/src/Resources/Articles/Pages/CreateArticle.php
/src/Resources/Articles/Pages/EditArticle.php
/src/Resources/Articles/Pages/ListArticles.php
/src/Resources/Articles/Schemas/ArticleForm.php
/src/Resources/Articles/Tables/ArticlesTable.php
/src/Resources/Articles/ArticleResource.php
/src/Services/ArticleService.php
/src/ArticlesPlugin.php
/tests/Feature/Services/ArticleServiceTest.php

O conteúdo detalhado de cada arquivo (exemplos de código, tabelas de campos) está nas skills, carregadas sob demanda conforme a tarefa:
- `creating-filament-admix-package` — scaffold completo de um pacote novo (config, factory, migration, seeder, lang, Model, ServiceProviders, Pages, Resource, Service, Plugin)
- `filament-admix-form-fields` — Schema/Form do Resource (layout, campos, macro `generateSlug()`)
- `filament-admix-table-conventions` — Table do Resource (columns, filters, actions, defaultSort)
- `filament-admix-permissions` — Grupos e permissões (`role_id`, `ResourcePolicy`, `PermissionRegistry`, `getExtraPermissions()` para actions próprias, testes com usuário restrito)
- `filament-admix-components` — catálogo de componentes e traits reutilizáveis do Admix (verificar antes de criar um componente novo)

</laravel-boost-guidelines>
