# Documentation

We keep everyday use, implementation details and research evidence separate.
The [project README](../README.md) gives a short overview; the pages below
answer more specific questions.

## Using the Application

| Question | Guide |
| --- | --- |
| What does a complete analysis look like? | [Illustrated user guide](user_guide.md) |
| How do we run the browser, API and database together? | [Docker Compose](compose_stack.md) |
| How do we run Python and the frontend separately? | [Local development](local_development.md) |
| How do we submit requests without the browser? | [HTTP API](api.md) and [image CLI](command_line.md) |
| What do the count notifications mean? | [Experimental alert rules](alert_rules.md) |
| What happens when a job fails or reaches a limit? | [Operational safeguards](operational_safeguards.md) |

## Understanding and Changing the Code

| Topic | Reference |
| --- | --- |
| Main applications, stores and deployment annotations | [Container view](architecture.md#the-running-application) |
| API routes, image/video processing and repositories | [Backend component view](architecture.md#backend-component-view) |
| Editable diagrams and PDF figures for LaTeX | [Diagram sources and exports](diagrams/README.md) |
| Image builds, storage and service startup order | [Docker lifecycle diagram](architecture.md#how-docker-builds-and-starts-the-app) |
| Tables, keys, column types and relationships | [Database ER diagram](database/database_schema.md#how-the-tables-are-connected) |
| Backend container and GPU setup | [Backend container](backend_container.md) |
| Checks, branches and dependency updates | [Development workflow](development_workflow.md) |
| Workflow coverage, test commands and required CI checks | [Application testing](testing.md) |
| Model and dependency details recorded with results | [Runtime provenance](runtime_provenance.md) |
| Screenshot sources and capture procedure | [Screenshot record](images/user-guide/README.md) |
| Interactive scene checks and live workflow results | [Scene workspace verification](scene_workspace_verification.md) |

## Writing the Thesis

The [evaluation results index](evaluation/results_index.md) is the starting
point for model metrics. It links each result to its protocol and supporting
records. A screenshot demonstrates the interface; it does not establish model
accuracy.

| Thesis material | Starting point |
| --- | --- |
| System Design and Implementation | [Architecture](architecture.md), [database schema](database/database_schema.md), [user guide](user_guide.md) |
| Chapter IV section plan and code references | [Writing outline](thesis/system_design_outline.md) |
| Chapter V tables, figures and interpretation limits | [Results and Discussion handoff](thesis/results_discussion_handoff.md) |
| Final application measurements and remaining prerequisites | [System evaluation plan](evaluation/system_evaluation_plan.md) |
| Frozen application, images, hardware and passing software gate | [System evaluation freeze](evaluation/system_refreeze.md) |
| Final system timing tables and collection progress | [System results](evaluation/system_results_refrozen.md) |
| Incomplete cold-process run and observed proxy failure | [Cold-process attempt](evaluation/cold_api_attempt.md) |
| Selected image/video inputs, sources and checksums | [System evaluation inputs](evaluation/system_scenarios.md) |
| Warm request timings, raw records and verification | [Measuring application workflows](evaluation/system_measurements.md) |
| Backend restarts, first requests and saved-result recovery | [Restart measurements](evaluation/system_restarts.md) |
| Browser submission-to-scene timings and live screenshots | [Browser result readiness](evaluation/browser_readiness.md) |
| Fresh-stack startup, service outages and saved-data recovery | [Stack lifecycle measurements](evaluation/stack_lifecycle.md) |
| Materials and Methods | [Evaluation protocol](evaluation/evaluation_protocol.md) and [dataset card](evaluation/dataset_card.md) |
| Results and Discussion | [Results index](evaluation/results_index.md), including unsuccessful experiments and limitations |
| Reproduction commands | [Running evaluations](evaluation/running_evaluations.md) and [Docker Compose](compose_stack.md) |

The lifecycle phase is recorded. The first cold-process attempt stopped on a
proxy failure; its evidence is retained and #172 precedes further collection.
Warm API and browser phases remain. Earlier deployment checks are not a
substitute for that evaluation. The
[quality roadmap](../quality_roadmap.md) records the remaining work.

## Research Plans and Historical Records

The [v2 plan](evaluation/evaluation_v2_plan.md),
[source inventory](evaluation/source_inventory_v2.md),
[annotation feasibility report](evaluation/annotation_feasibility_v2.md),
[UAVDT adapter](evaluation/uavdt_adapter.md) and
[media check](evaluation/uavdt_media_check.md) describe ongoing evaluation work,
not new accuracy scores.

The [development log](development_log.md) explains how the project changed.
The [dashboard verification](dashboard_verification.md) and
[runtime recovery](runtime_recovery.md) reports record checks on particular
dates. Their test counts, dependency versions and session IDs belong to those
checks, not necessarily to the current checkout.
