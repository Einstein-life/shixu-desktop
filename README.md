# Shixu Desktop

[![Latest release](https://img.shields.io/github/v/release/Einstein-life/shixu-desktop?display_name=tag)](https://github.com/Einstein-life/shixu-desktop/releases/latest)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

**A local-first research workspace connecting wet-lab execution, bioinformatics planning and evidence-based project records.**

Shixu Desktop helps molecular biology, plant science and bioinformatics researchers keep the context around a study together over time:

> **Research question → Analysis workflow → Result evidence → Conclusion → Next step**

Research records stay on the computer. Shixu links project plans, experiment results, analysis steps and files without requiring a cloud account or moving original data.

## Downloads

**v1.1.3 is the current stable release for Windows and macOS.** It includes the integrated molecular research workspace, cross-assay sample pairing, stage-level evidence records and date/time selectors with quick actions.

| Platform | Version | Installer |
| --- | --- | --- |
| Windows 10/11, x64 | v1.1.3 | [Download Windows installer](https://github.com/Einstein-life/shixu-desktop/releases/download/v1.1.3/Shixu-Desktop-1.1.3-win-x64.exe) |
| macOS, Intel | v1.1.3 | [Download Intel DMG](https://github.com/Einstein-life/shixu-desktop/releases/download/v1.1.3/Shixu-Desktop-1.1.3-mac-x64.dmg) |
| macOS, Apple Silicon (M series) | v1.1.3 | [Download Apple Silicon DMG](https://github.com/Einstein-life/shixu-desktop/releases/download/v1.1.3/Shixu-Desktop-1.1.3-mac-arm64.dmg) |

The [v1.1.3 release page](https://github.com/Einstein-life/shixu-desktop/releases/tag/v1.1.3) includes macOS ZIP archives, [SHA-256 checksums](https://github.com/Einstein-life/shixu-desktop/releases/download/v1.1.3/SHA256SUMS.txt) and platform validation reports. Earlier Release downloads have been removed; source tags and commit history are retained.

See the [test and screenshot guide](docs/INTEGRATED-WORKFLOW-TEST-GUIDE.md) and [four English project-workspace previews](docs/integrated-workflow/README.md). Run `npm run preview:integrated` for an isolated source preview, then select **Projects → Load examples**.

**Signing status:** The Windows installer does not have a publisher certificate. The macOS apps use ad-hoc signatures; they are not Developer ID signed or notarized. Your operating system may display a publisher or security approval notice. Follow the system’s normal prompts; do not disable security protections.

## How it supports research

The [v1.1.3 release notes](docs/RELEASE-v1.1.3.md) describe the research workspace and convenient time entry. On macOS, the floating window waits for its first rendered frame before appearing and respects startup hide/show requests.

### Connect experiments and analyses

Create a project around a research question, select and edit an analysis scaffold, then record sample information, software and reference versions, parameters, QC decisions, findings and limitations. Link local files, web reports or remote paths to a project or an individual workflow step.

In **Lab bench → Record results**, connect an experiment to a research project. Its results and file references then appear with that project’s **Analysis & results**. Link evidence to a conclusion and create the next action from the same record. Project records, research-plan drafts and weekly summaries can reuse this information as Markdown.

### Keep work moving at the bench and desk

- Organize hands-on tasks, writing, analysis, meetings and waiting work in one daily schedule.
- Record experiments with preparation checklists, ordered hands-on/waiting steps, sample references and reagent lots.
- Run persistent timers, see due or overdue steps, and review work after resuming the app.
- Use dilution and master-mix calculators with values you enter yourself.
- Open the floating panel in always-visible or edge-docked mode; scroll through all unfinished tasks in its compact view without expanding it.
- Drag the compact floating ball to a preferred screen position; the location is retained when the panel expands, collapses or restarts. Click the ball to expand.

A timer marks a planned handoff time. It does not certify that a step succeeded or passed QC. Notifications require the application to be running, and sleep may delay them.

### Plan common bioinformatics workflows

The project workspace includes 12 editable planning scaffolds covering bulk and single-cell RNA-seq, ATAC-seq, ChIP-seq/CUT&Tag, WGBS/RRBS, WGS/WES, small RNA, 16S/ITS, metagenomics, quantitative proteomics, metabolomics and multi-omics.

These scaffolds are for planning and documenting work. They do not install or run analysis pipelines; execute analyses in your validated computing environment.

### Enter stage and waiting times

Select dates and times directly for **Start time**, **Completion time** and **Expected finish**. **Now** fills an empty field; **Clear** removes a time. Expected finish also offers **In 30 min**, **In 1 h** and **In 2 h**. Populated values can be edited directly, and shortcuts require clearing first to prevent accidental replacement. Times display locally; opening or editing an unrelated field preserves the saved timestamp. Completion before start is flagged before saving.

### Windows launch at login

Use the Launch at login button to enable or disable the installed app. The setting is verified against Shixu’s own startup entry, including the executable path, arguments and Windows enabled state. Paths containing spaces are quoted.

### Manage projects and desktop access

Projects, examples, and archived projects can be deleted with confirmation. Associated tasks and experiments are kept by default; optional cascade deletion preserves experiments shared by other projects. A backup is required before deletion, and linked files remain on disk. The floating ball stays visible when the main window is minimized. Launching the app again activates the existing application instance.

To upgrade, quit Shixu (including the tray/background instance) and install the appropriate version in the same location, or replace the existing macOS app. The application identity and local data directory are unchanged. Export a JSON backup before updating; linked research files stay in their original locations.

## English-first onboarding

A new installation opens in English with an empty workspace. Click the single **Projects → Load examples** button to add six plant research projects and one wheat/rye ncRNA project, with 22 linked tasks and seven experiments:

- Arabidopsis salt-stress transcriptomics and qPCR validation
- Rice drought methylation–expression integration
- Tomato rhizosphere microbiota under low phosphorus
- Maize heat stress and pollen viability
- Wheat leaf-rust interaction and resistance candidates
- Soybean nodulation and rhizosphere communities
- Rye-derived ncRNA loci in wheat across WGS, bulk RNA-seq, small RNA-seq and qPCR

Each example project title begins with **[Example]**; its research notes and task titles use ordinary project language. Loading can be repeated without overwriting edits or creating duplicate projects. The interface can be switched to Chinese without translating user-authored study records.

Examples include study context and planned workflow records. Add your samples and result files, then enter reviewed results and conclusions using your laboratory's approved SOPs.

Images, PDFs, Word documents and other files can be associated with a project or workflow stage. The current page displays the filename, link, associated stage and notes, but does not show file contents inline. Local-file actions locate the item in the file manager; web links open in the browser. File-access checks report availability, not whether a file supports a scientific conclusion.

## Screenshots

| Schedule (wet-lab filter) | Projects |
|:---:|:---:|
| ![English schedule with plant wet-lab tasks](docs/images/app-board-en.png) | ![English project progress and research evidence](docs/images/app-projects-en.png) |

| Review and weekly report | Floating panel |
|:---:|:---:|
| ![English review and generated weekly summary](docs/images/app-review-en.png) | ![Expanded floating panel with English plant research tasks](docs/images/dock-expanded-en.png) |

Screenshots show the English interface with the optional plant research examples loaded.

| Integrated project and samples | Execution and task matching |
|:---:|:---:|
| ![Scientific question and sample pairing](docs/integrated-workflow/figure4a-project-and-samples.png) | ![Waiting work and an available short task](docs/integrated-workflow/figure4b-execution-and-matching.png) |

| Evidence and follow-up | Research summary |
|:---:|:---:|
| ![Stage-linked evidence and follow-up](docs/integrated-workflow/figure4c-evidence.png) | ![Structured research summary](docs/integrated-workflow/figure4d-summary.png) |

## Run from source

Requires Node.js 20 or later.

```bash
npm ci
npm run localize
npm start
```

Run checks and build installers with:

```bash
npm test
npm run check
npm run dist:win
npm run dist:mac
```

Build macOS packages on macOS. The build scripts write artifacts to `win/` and `mac/`.

## Local data and migration

Projects, tasks, experiment records and settings are saved locally. Shixu does not upload linked files. JSON import/export supports manual backup and transfer; desktop saves also keep a rotating backup. File references store paths rather than file contents, so linked files are not bundled into JSON or Markdown exports.

For compatibility, this release retains the existing `Shixu Desktop 2 Beta` data directory. Export a JSON backup before installing or upgrading. Existing records and saved language preferences are retained. Unchanged, provenance-verified Chinese example families are backed up and removed during migration. Edited examples or examples linked to user work are preserved. English examples load only after clicking Load examples.

## Validation and scope

v1.1.3 runs 144 automated tests and validates the Windows x64, Intel Mac and Apple Silicon Mac packages on native runners. Checks cover internal versions, 26 packaged runtime files, isolated startup, synthetic record retention and 13 integrated research workflows per platform. macOS checks include ad-hoc signatures, DMG/ZIP integrity and floating-window transparency. Time controls were additionally exercised in English and Chinese with Shanghai and New York time zones. See the exact source commit, package hashes and workflow run in [release-validation-summary.json](https://github.com/Einstein-life/shixu-desktop/releases/download/v1.1.3/release-validation-summary.json).

These checks cover automated behavior, packaged source and first-run startup; full manual install/uninstall acceptance, visual layout and native notifications require testing on the target device. Shixu complements laboratory SOPs, ELN/LIMS systems and workflow engines; it does not provide a regulated immutable audit trail or automatically execute bioinformatics pipelines.

An intermittent Windows text-input problem has been reported but has not been reproduced. v1.1.3 does not claim a fix for that issue. If it recurs, report the preceding action, affected fields, and whether English, digits and Chinese are all affected.

## Citation and support

For research-software evaluations, cite the software version and report the operating system, processor architecture and workflow scaffolds used. Please open a [GitHub issue](https://github.com/Einstein-life/shixu-desktop/issues) to report a problem or suggest an improvement.

## License

MIT. See [LICENSE](LICENSE).
