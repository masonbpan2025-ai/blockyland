# The builder of a whole film (BUILD_TRIALS section 15)

You build the film **<FILM>** for the pipeline **<PIPE>**. Read `film/guides/tests/BUILD_TRIALS/briefs/film-COMMON.md`
first and whole: the independence rules, where to read, where to write, the cycle.

## Your task: <TASK>

- **`build`:** build the whole film from `film/guides/tests/<DIR>/ANNOTATED_STORY.md`: every shot of its shot list, at
  its frames, with its lens, its few, the skills it names, the faces and the look. Then wire your page for Theater Mode,
  as the closed skill tests' pages are wired.
  - Work act by act. Check that each act loads in node before the next: syntax, imports, the battle or the plan playing.
  - <CYCLE_RULE>
- **`fix-N`:** read the reviewer's orders, `outputs/build-trials/films/<FILM>-<PIPE>/review-N.md`. Apply every order to the
  shot it names, and touch no shot the review passes. Check that the page still loads in node.
  - <CYCLE_RULE>

When done, append a section "<TASK>" to `outputs/build-trials/films/<FILM>-<PIPE>/builder.md`: what you built or changed,
shot by shot or act by act, and the plan gaps. Write DELIVERY.md as film-COMMON.md says. Reply in under 120 words.
