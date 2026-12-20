# Cloud & DevOps Engineering · Level 3

Five local projects for the two-week Elevvo Pathways internship. Each project folder includes setup instructions, design decisions and limitations.

## Review the submission offline

From the repository root, run `node verify.cjs` with Node.js 22 or later. No installation, credentials or network connection are required. The command runs the API tests and checks the recorded results for projects 2–5. It leaves the evidence unchanged. To reproduce the original experiments, use the instructions in each folder.

| Project | What to check | Evidence |
|---|---|---|
| [1 · Serverless orders API](task-01-serverless-api) | The same order ID can belong to two users. A duplicate within one user returns 409. | [SAM routes and table](task-01-serverless-api/template.yaml) · [15 tests](task-01-serverless-api/tests/unit.test.js) · [Sample responses](task-01-serverless-api/sample-output.txt) |
| [2 · Terraform](task-02-terraform) | Four mocked plan tests cover subnet placement, application ingress and private encrypted RDS. | [Architecture](task-02-terraform/docs/architecture.md) · [Tests](task-02-terraform/tests) · [Output](task-02-terraform/test-output.txt) · [CI run](https://github.com/mohamedyouns238-lang/devops-engineering-labs/actions/runs/48632049279) |
| [3 · Load testing](task-03-load-testing) | The baseline passed a gradual ramp but missed burst latency targets. A five-second cache lowered burst p99 from 3,746.6 ms to 3.9 ms at the cost of freshness. | [Six measurements](task-03-load-testing/results/summary.md) · [Thresholds](task-03-load-testing/load-test.js) · [Raw results](task-03-load-testing/results) |
| [4 · Backup and recovery](task-04-backup-dr) | Two restored files matched their checksums. Restore and verification took 1.34 seconds on the small sample dataset. | [Recorded run](task-04-backup-dr/evidence/run-output.txt) · [Recovery procedure](task-04-backup-dr/docs/runbook.md) |
| [5 · Distributed tracing](task-05-distributed-tracing) | A backend delay raised median checkout latency from 62 to 1,530 ms. The product listing stayed at 24 ms. | [Incident analysis and screenshots](task-05-distributed-tracing/INCIDENT_ANALYSIS.md) · [80 requests](task-05-distributed-tracing/evidence/results.json) |

The API uses the container-free option with API Gateway event fixtures and an in-memory adapter. Earlier storage testing used Moto. SAM local and DynamoDB Local have not been run together. Terraform tests use mock providers and do not demonstrate a live AWS deployment.

## Optional industry labs

- [Secure pipeline](industry-01-iac-pipeline) — [Gitleaks, Checkov and validation](https://github.com/mohamedyouns238-lang/devops-engineering-labs/actions/runs/48632049185). AWS plan and apply were skipped.
- [Kubernetes](industry-02-kubernetes) — [Local kind deployment and network policy checks](https://github.com/mohamedyouns238-lang/devops-engineering-labs/actions/runs/48632048918).
- [EKS capstone](industry-03-eks-capstone) — implementation draft only. No live deployment or teardown is claimed. This optional project is excluded from the five submissions above.
