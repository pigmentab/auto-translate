# Changelog

All notable changes to the Auto-Translate plugin will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.6.6] - 2026-12-02

### Fixes

- Nested docs: publishing a parent page in the default locale now syncs the other locales of the
  parent too. Before, only the default locale was saved, with no error and no log line.
  The locale sync passes the caller's `req` to `payload.update`, and Payload wrote the target locale
  and `skipAutoTranslate` into it. Nested-docs `resaveChildren` saves the children with the parent's
  `req`, so the parent then skipped its own sync. The plugin now restores `req.locale`,
  `req.fallbackLocale` and `req.context` after each update.
- Arrays: keep the row `id` of non-localized arrays and blocks on target-locale writes.
  Before, the plugin removed every row `id`, so Payload deleted and re-inserted the rows of
  non-localized arrays (for example the fields of a form), and the translations of the other locales
  were lost. The plugin now removes the `id` only for rows of localized arrays and blocks, or rows
  inside a localized parent, where a reused `id` causes a Postgres 23505 error.

---

## [1.6.5] - 2026-11-20

### Fixes

- Translation Settings "Document modified" modal: unlock is now client-only (no API write).
  The unlock POST in 1.6.4 still bumped `updatedAt` and tripped Payload's stale check on first edit.
  Field `update` access allows the save when the request carries `lockTranslationSettings: false`;
  `beforeChange` re-locks on the same write.
- Model dropdown: resolve chat/text models via [models.dev](https://models.dev) modality metadata
  (text output, no audio) intersected with the account's OpenAI `/v1/models` list, so voice/live/realtime
  models like `gpt-live-1` stay out without maintaining a brittle denylist.

---

## [1.6.4] - 2026-11-20

### Fixes

- Translation Settings: re-lock in `beforeChange` instead of a second `updateGlobal` in `afterChange`.
  Incomplete — unlock still POSTed and could show the stale modal; fixed properly in 1.6.5.

---

## [1.6.3] - 2026-11-17

### Fixes

- Skip custom `temperature` for GPT-6+ models (e.g. `gpt-6.1-terra`, `gpt-6-astra`), not only GPT-5+.
  Those models default to `reasoning_effort: medium` and return 400 when a non-default temperature is sent,
  which broke Auto Translate even though the model appeared in the settings dropdown.

---

## [1.6.2] - 2026-09-24

### Fixes

- `relationship` and `upload` fields are no longer sent to the translator. Translating a `relationTo`
  value (e.g. "pages" to "sidor") pointed the field at a collection that does not exist and crashed the
  admin.
- Values at paths ending in `relationTo` or `blockType` are skipped, so polymorphic relationship targets
  and block slugs keep their original values
- Relative URLs and paths such as `/about-us` are no longer translated. Previously only absolute
  `http(s)://` URLs and media file paths were skipped, so internal link URLs could come back translated.
  Any string that starts with `/` and contains no whitespace is now left as is.

---

## [1.6.1] - 2026-09-23

### Fixes

- **Access control**: the `lockTranslationSettings` field and the protected Translation Settings fields
  (system prompt, translation rules, model, temperature, max tokens) now gate updates on the persisted
  lock state rather than the incoming request payload, closing a bypass where a single API call could
  unlock and edit settings in one step
- **Access control**: `translation-exclusions` records now check the requester's actual permission on the
  referenced collection/document instead of only requiring "any authenticated user"
- **Access control**: updating a `translation-exclusions` record checks access to both the document it
  currently points at and any new target, so a record can no longer be repointed away from a document
  the requester cannot access. Bulk update/delete of exclusion records (no `id`) is denied.
- Fixed the field-lock UI (`TranslationControl`) sending/querying `collection` instead of the collection's
  real `collectionSlug` field, which silently broke saving and loading field locks
- Fixed `documentId` being sent as a raw (possibly numeric) value instead of a string, which could break
  field-lock matching on collections with numeric IDs
- `TranslationControl` no longer queries exclusions on the default locale, where it is hidden
- Fixed a React "Rendered more hooks than during the previous render" risk in `TranslationControl` caused
  by early returns placed between hook calls
- Fixed `injectTranslationControls` skipping localized fields nested inside `row`/`collapsible` layout
  fields (fields without a `name`)
- Fixed `getExclusions`/`updateExclusions` silently swallowing database errors and failing open (treating
  a failed lookup as "no exclusions"); errors are now logged unconditionally and surfaced to the caller
- Admin UI requests (OpenAI model dropdown, field-lock toggle, settings lock) now build their URLs from
  the app's `serverURL` + `routes.api` instead of a hardcoded path, so they work with custom API routes
  such as `routes.api: '/payload/api'` (previously the model dropdown only worked on `/payload/api` and
  the field-lock/settings-lock calls only on `/api`)

### Removed

- Removed the unused `TranslationSettingsLock` component (superseded by `LockTranslation`, never exported)
  and several unused helper functions in `utilities/fieldHelpers.ts`
- Removed the in-repo `docs/` folder of ad-hoc development notes (stale and superseded by fixes above); a
  GitHub Wiki with maintained documentation is planned

### Development

- Dev/test environment upgraded to Payload 3.90.1 (all `@payloadcms/*` in lockstep) and Next.js 16.3.5
  (Payload 3.90 requires Next `>=16.3.3`). Added a dev migration for Payload 3.90's
  `users.reset_password_requested_at` column and the pending `translation_settings.temperature` nullability
  change. Peer dependency stays `payload@^3.85.0`; the plugin uses no APIs changed by 3.86–3.90.

### Verified

- Integration tests pass and the admin builds against Payload 3.90.1 / Next.js 16.3.5
- Confirmed translation, field-level locking, and nested-docs parent/child creation behave identically on
  both MongoDB and Postgres adapters

---

## [1.6.0] - 2026-07-22

### Features

- OpenAI model selector on Translation Settings (live model list)
- Hide temperature for GPT-5+ / o-series models (API rejects custom temperature)

### Fixes

- Skip sending custom temperature for models that do not support it

---

## [1.3.4] - 2025-11-20

- Chore: cleanup and update configurations

## [1.3.3] - 2025-11-20

- Update repository URL in package.json to reflect correct ownership

## [1.3.2] - 2025-11-20

### ✨ Features

- **Translation Settings Lock** - Added lock/unlock controls to prevent accidental changes to translation settings
  - Settings are locked by default (read-only) for safety
  - User-friendly unlock → edit → save → auto-lock workflow
  - Prominent lock/unlock button with clear visual feedback (🔒/🔓)
  - Automatically re-locks after saving to protect critical settings
  - Protects system prompt, translation rules, model, temperature, and max tokens
  - Added `LockTranslation` component with form-based access control
  - Added `TranslationSettingsLock` component with client-side DOM manipulation
  - Exported `LockTranslation` component via `@pigment/auto-translate/client`

### 🐛 Bug Fixes

- **Fixed Mongoose reserved keyword warning**
  - Renamed `collection` field to `collectionSlug` in translation-exclusions collection
  - Eliminates Mongoose warning: "`collection` is a reserved schema pathname"

- **Fixed development seed script issues**
  - Fixed "parseEditorState: type 'undefined' + not found" error in Lexical richText fields
  - Added proper Lexical editor state structure with required `type: 'root'` field
  - Seed now checks for existing posts and skips if data already exists
  - Prevents duplicate seeding on every dev server restart
  - To re-seed: delete all posts from admin panel and restart dev server

### 🔧 Improvements

- Enhanced `translation-settings` global with access control based on lock state
  - All fields now check `lockTranslationSettings` field for edit permission
  - Added hidden `lockTranslationSettings` checkbox field (default: true)
  - Added `afterChange` hook to auto-lock settings after save
  - Updated field descriptions with warning for translation rules

- Improved development workflow
  - Auto-seeding only happens once (when no posts exist)
  - Clear logging messages show when seeding is skipped
  - To re-seed: simply delete posts and restart server

---

## [1.3.1] - 2025-11-14

### 🐛 Bug Fixes

- **Fixed hook compatibility with Payload CMS 3.37+**
  - Migrated from deprecated `afterChange` hook to `afterOperation` hook
  - Changed operation detection from `'update'` to `'updateByID'` to match new hook API
  - Updated hook arguments to use `result` instead of `doc` for better compatibility
  - Added `req` parameter to `payload.update()` calls for proper context propagation
  - Fixed document ID handling with `.toString()` conversion for better type safety

- **Fixed context propagation in hook prevention**
  - Added safety check for `req` existence before accessing `context`
  - Improved infinite loop prevention with more robust context checking
  - Better handling of hooks that don't have `req` in arguments

### ✨ Features

- **Exported TranslationService for direct use**
  - Added `TranslationService` export to main plugin and RSC exports
  - Made `translateWithOpenAI()` method public for direct programmatic access
  - Enables custom translation workflows outside of the automatic hook system
  - Useful for batch operations, custom triggers, or API endpoints

### 🔧 Improvements

- **Enhanced debugging and error logging**
  - Added operation type logging for better debugging
  - Improved error messages for missing documents or invalid operations
  - Better visibility into hook execution flow

---

## [1.3.0] - 2025-11-13

### ✨ Features

- **Dynamic Translation Settings** - Translation prompts and parameters are now fetched from the `translation-settings` global
  - Customize system prompt and translation rules through admin UI
  - Change model, temperature, and max tokens without redeploying
  - Use `{fromLocale}` and `{toLocale}` placeholders in custom prompts
  - Settings changes take effect immediately
  - Automatic fallback to sensible defaults if settings not configured

### 🐛 Bug Fixes

- **Enhanced Error Handling** - Dramatically improved error reporting for translation failures
  - Detailed error messages with full context (collection, document ID, locales)
  - Stack traces in debug mode for easier troubleshooting
  - OpenAI-specific error detection and logging
  - Better JSON parsing error messages with sample output
  - Contextual error messages showing translation direction

### 🚀 Performance

- **Configurable Timeouts** - Added `provider.timeout` configuration option
  - Default: 30 seconds
  - Useful for Vercel deployments with execution time limits
  - Separate timeout for each OpenAI API call
  - Enhanced logging shows payload size and timeout used

### 📚 Documentation

- Added `docs/DYNAMIC_TRANSLATION_SETTINGS.md` - Complete guide to using dynamic settings
- Added `docs/ERROR_HANDLING_FIX.md` - Troubleshooting guide for translation errors
- Updated type definitions with inline JSDoc for better IDE support

---

## [1.2.1] - 2025-11-13

Hotfix to update install command

## [1.2.0] - 2025-11-13

### 🎉 Production Ready Release

This release marks the plugin as production-ready with improved documentation, cleaned codebase, and proper package metadata.

### ✨ Features

- **New: `enableExclusions` config option** - Ability to completely disable field-level exclusions
  - When `false`: No exclusions collection, no translation control buttons, simpler setup
  - When `true` (default): Full featured with field-level locking
  - Global/collection-level `excludeFields` still work regardless of this setting

### 🐛 Bug Fixes

- **Fixed translation exclusions being shared across documents**
  - Added double verification: query filters by documentId AND response is validated
  - Component now properly resets state when switching between documents
  - Added extensive logging for debugging
- **Fixed duplicate translation controls on group/blocks/array/tabs fields**
  - Container fields no longer show translation controls
  - Only actual data fields within containers show controls
- **Fixed translation controls not appearing for fields inside tabs**
  - Correct path handling for unnamed tabs (use root path)
  - Correct path handling for named tabs (use tab name as prefix)
  - Added test collection `landing-pages` to verify tabs support

### 📚 Documentation

- **Enhanced README**: Added comprehensive support section and updated links
- **Updated repository information**: Proper author, email, and website metadata
- **Improved CHANGELOG**: Following Keep a Changelog format with semantic versioning

### 🧹 Maintenance

- Removed temporary and test files (dev.log, optimization-test.js)
- Enhanced `.gitignore` with comprehensive exclusions
- Added proper package metadata (author, homepage, repository)
- Cleaned up project structure for npm publication

---

## [1.1.0] - 2025-11-10

### ⚡ Performance Improvements

- **Major translation speed optimization**: 10-15x faster for large documents
  - Smart string extraction: Only sends translatable content to API (80-95% size reduction)
  - String deduplication: Identical strings translated once and reused
  - Enhanced Lexical editor support: Skips empty paragraphs and whitespace-only nodes
  - Configurable minimum string length threshold
- **New configuration options**:
  - `minStringLength` (default: 3): Minimum characters to translate
  - `enableDeduplication` (default: true): Toggle string deduplication
  - Improved debugging output with detailed optimization stats

- **Performance metrics**:
  - Example event document: 8,423 bytes → 847 bytes (89.9% reduction)
  - Translation strings: 127 instances → 18 unique (85.8% reduction)
  - Translation time: 45-60s → 3-5s (10-15x faster)

### ✨ Improvements

- Enhanced `shouldSkipString` logic:
  - Better whitespace detection (skips single spaces)
  - Configurable minimum string length
  - Improved short string handling
- Lexical editor optimizations:
  - Automatically skips whitespace-only text nodes
  - Preserves document structure while extracting only translatable text
  - Special handling for empty paragraphs
- Better debugging:
  - Visual optimization stats with emojis (📊, 🔄, 💾, 📦, 🎯)
  - Shows unique vs total string counts
  - Displays deduplication savings percentage
  - Reports size reduction metrics

### 📚 Documentation

- **New: PERFORMANCE_OPTIMIZATION.md** - Comprehensive performance guide
  - Detailed explanation of optimization features
  - Configuration examples and best practices
  - Troubleshooting guide
  - Performance comparison tables
  - Migration guide for upgrading

- Updated README with performance section
- Added performance feature to feature list

### 🐛 Bug Fixes

- **Fixed module resolution error**: Changed component import path from `'auto-translate/client'` to `'@pigment/auto-translate/client'`
  - Resolves "Module not found: Can't resolve 'auto-translate/client'" error
  - Ensures proper package exports work when installed in other projects
  - Updated `injectTranslationControls.ts` to use correct package name
- **Fixed missing translation settings global**: Now automatically registers the `translation-settings` global
  - Added `getTranslationSettingsGlobal` import to main plugin
  - Initializes `config.globals` if it doesn't exist
  - Registers translation settings UI with configurable slug
  - Added `translationSettingsSlug` config option (default: 'translation-settings')
  - Exported `getTranslationSettingsGlobal` for manual registration if needed
- Fixed potential issue with deduplication map not being used correctly
- Improved reconstruction logic to handle deduplicated translations

---

## [1.0.1] - 2025-11-07

### 🐛 Bug Fixes

- **Fixed autosave triggering translations**: Translations now only trigger when explicitly publishing documents, not during autosave operations
  - Added `_status` check to skip draft saves
  - Prevents unnecessary API calls and costs during autosave
  - Only translates when `doc._status === 'published'` or when drafts are disabled

- **Fixed TranslationControl showing in default locale**: Lock button now only appears in secondary locales
  - Added check to hide component when `currentLocale === defaultLocale`
  - Exclusions in default locale had no effect on translations anyway
  - Makes the UI clearer - you can only lock translations in target locales
  - Pass `defaultLocale` prop to TranslationControl component

### ✨ Improvements

- **Enhanced TranslationControl component with detailed logging**:
  - Added console logs to help debug exclusion behavior
  - Added locale verification checks when loading/saving exclusions
  - Improved error messages and warnings for locale mismatches
  - Better visibility into what exclusions are being loaded/saved per locale

- **Improved translation-exclusions collection UI**:
  - Added clear description emphasizing per-locale nature
  - Made collection/documentId/locale fields visible in sidebar
  - Added "group: Settings" for better organization
  - Added helpful field descriptions
  - Improved default columns in list view

### 📚 Documentation

- Updated README with note about drafts/autosave behavior
- Added "Drafts and Autosave Behavior" section to ARCHITECTURE.md
- Updated translation flow diagram to include status check
- **New: PER_LOCALE_EXCLUSIONS.md** - Comprehensive guide to per-locale exclusion system
  - Explains how exclusions are stored independently per locale
  - Debugging guide with console log examples
  - Troubleshooting common issues
  - Test scripts to verify per-locale behavior
- **New: DEFAULT_LOCALE_EXCLUSIONS.md** - Explains why lock buttons only appear in secondary locales
  - Visual guide showing UI differences between default and secondary locales
  - Technical explanation of translation flow
  - Common questions and best practices
  - Clarifies that exclusions control TARGET locales, not source

---

## [1.0.0] - 2025-11-05

### 🎉 Initial Release

#### ✨ Features

- **One-Way Auto-Translation**: Automatically translate content from default locale to all secondary locales on save
- **Field-Level Exclusion Controls**: Lock specific fields from auto-translation with UI toggles
- **Smart Translation Merging**: Preserves locked fields when updating default language content
- **OpenAI Integration**: Built-in support for GPT-4o and other OpenAI models
- **Custom Provider Support**: Extensible architecture for custom translation services
- **Flexible Configuration**: Per-collection settings, global exclusions, and debugging options
- **Metadata Collection**: Tracks field-level exclusions per document/locale
- **RESTful API**: Endpoints for managing translation exclusions
- **TypeScript**: Full type safety and IntelliSense support
- **Debug Mode**: Detailed logging for development and troubleshooting

#### 🏗️ Architecture

- Modular, extensible design inspired by payload-ai plugin
- Clean separation of concerns:
  - `services/translationService.ts` - Translation logic
  - `utilities/fieldHelpers.ts` - Data manipulation helpers
  - `collections/translationExclusions.ts` - Metadata storage
  - `components/TranslationControl.tsx` - UI components
  - `endpoints/translationExclusionsEndpoint.ts` - API endpoints

#### 📚 Documentation

- **README.md**: Main documentation with features and configuration
- **QUICKSTART.md**: 5-minute setup guide
- **USAGE_GUIDE.md**: Detailed usage examples and workflows
- **INTEGRATION_EXAMPLES.md**: Real-world code examples
- **ARCHITECTURE.md**: Technical architecture documentation
- **SUMMARY.md**: Quick overview and implementation checklist

#### 🎨 UI Components

- **Translation Control Button**: Per-field lock/unlock toggle
- **Translation Sync Toggle**: Document-level enable/disable switch
- **Visual Indicators**: 🌐 (auto-translate) and 🔒 (locked) icons

#### 🔧 Configuration Options

```typescript
{
  collections: Record<CollectionSlug, boolean | CollectionConfig>
  disabled?: boolean
  debugging?: boolean
  provider?: {
    type: 'openai' | 'custom'
    model?: string
    apiKey?: string
    baseURL?: string
    customTranslate?: Function
  }
  excludeFields?: string[]
  enableTranslationSyncByDefault?: boolean
  translationExclusionsSlug?: string
}
```

#### 🚀 Supported Features

- ✅ Simple fields (text, textarea, etc.)
- ✅ Rich text fields (Lexical)
- ✅ Nested objects and groups
- ✅ Arrays and array fields
- ✅ Blocks
- ✅ Tabs
- ✅ Deep nesting support
- ✅ Relationship fields (excluded by default)
- ✅ Upload fields (excluded by default)

#### 🔒 Security

- Respects Payload's built-in access control
- Translation operations run with user's permissions
- API endpoints honor collection access rules
- No sensitive data logging (unless debug mode)

#### 📦 Package

- Published as `@pigment/auto-translate`
- Requires Payload CMS 3.37.0+
- Peer dependency on OpenAI SDK
- Full ESM support

---

## Roadmap

### Upcoming Features

- [ ] Batch translation API for bulk operations
- [ ] Translation history tracking
- [ ] Translation quality scoring
- [ ] Support for more translation providers (DeepL, Google Translate)
- [ ] Translation review workflow
- [ ] Cost tracking and analytics
- [ ] Scheduled translations
- [ ] Translation cache layer
- [ ] Webhook support for translation events
- [ ] Multi-tenancy support enhancements

### Under Consideration

- Bidirectional translation (with conflict resolution)
- Real-time translation preview
- Translation memory/glossary
- A/B testing for translations
- SEO optimization suggestions
- Translation analytics dashboard

---

## Migration Guides

### From Manual Translation

If you're currently manually translating content:

1. **Backup your database**
2. **Install the plugin** with collections disabled
3. **Test with a single collection** first
4. **Gradually enable** more collections
5. **Train your team** on the lock/unlock workflow

The plugin won't overwrite existing translations on first run.

### From Other Translation Plugins

Contact support for migration assistance.

---

## Breaking Changes

None (initial release)

---

## Known Issues

### Version 1.0.0

1. **Large documents (>100KB)**: May hit OpenAI token limits
   - **Workaround**: Use field exclusions to reduce payload size

2. **Rate limiting**: No built-in rate limiting for OpenAI
   - **Workaround**: Use custom provider with rate limiting logic

3. **Concurrent edits**: Simultaneous edits in different locales may conflict
   - **Workaround**: Use field locking and proper workflow

4. **Rich text formatting**: Some complex formatting may not translate perfectly
   - **Workaround**: Review and adjust translations manually

---

## Support

- **Issues**: https://github.com/pigment-se/auto-translate/issues
- **Discussions**: https://github.com/pigment-se/auto-translate/discussions
- **Website**: https://pigment.se
- **Email**: dev@pigment.se
- **Discord**: Join Payload CMS Discord

---

## Contributors

- **Team Pigment** - Development and maintenance

---

## License

MIT License - see [LICENSE](./LICENSE) for details

---

## Acknowledgments

- Inspired by [@ashbuilds/payload-ai](https://github.com/ashbuilds/payload-ai)
- Built with [Payload CMS](https://payloadcms.com)
- Powered by [OpenAI](https://openai.com)
