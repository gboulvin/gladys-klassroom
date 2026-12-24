# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-04

### Added

- First version of the Klassroom integration (cloud): one device per child with _Unread messages_ and _Pending signatures_ counters, `new_message` and `signature_required` scene triggers, a `refresh_klassroom` scene action, an `overview` dashboard widget and a "Test the connection" button. The Klassroom endpoints are unverified guesses (no public API).
- Manifest texts, documentation and messages in English, French, German and Spanish; new cover image.

### Changed

- Checked the SDK: `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

### Removed

- The template's demo devices, weather driver, scene actions and widget.

[Unreleased]: https://github.com/gboulvin/gladys-klassroom/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-klassroom/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-klassroom/releases/tag/v1.1.0
