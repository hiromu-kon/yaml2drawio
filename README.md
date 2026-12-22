<img src="docs/images/logo.svg" alt="yaml2drawio logo" width="96">

# yaml2drawio

**English** | [日本語](README.ja.md)

[![CI](https://github.com/hiromu-kon/yaml2drawio/actions/workflows/ci.yml/badge.svg)](https://github.com/hiromu-kon/yaml2drawio/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/yaml2drawio)](https://www.npmjs.com/package/yaml2drawio)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Infrastructure diagrams as code, output as editable draw.io files.**

yaml2drawio turns a YAML description of your infrastructure into a laid-out [draw.io](https://www.drawio.com/) diagram.
You describe the structure — what sits inside what, in which order, and what connects to what — and yaml2drawio computes every coordinate.

![An e-commerce platform drawn by yaml2drawio](docs/images/ecommerce.png)

<sub>Generated from [examples/ecommerce.yaml](examples/ecommerce.yaml) and rendered with draw.io.</sub>

> [!NOTE]
> Early release (0.x). The YAML format may still change between minor versions.

yaml2drawio only draws diagrams. It does not read or change your cloud resources.

## Why

- **Diagrams drawn by hand or by AI drift.** Positions change every time you regenerate, icons are wrong, and lines run over labels.
- **Diagram-as-code tools usually render images.** You get a PNG or SVG, so you cannot fine-tune the result in draw.io or keep editing it with your team.

yaml2drawio keeps the diagram in version control as readable text and still gives you a native `.drawio` file.

## Features

- **Structure, not coordinates**
  Nesting, order and direction decide the layout, so the same YAML always produces the same diagram.
- **Official draw.io shapes**
  Icons come from a catalog extracted from draw.io's own shape library (about 1,900 icons: 930 for AWS, 143 for Google Cloud, 701 for Azure and 78 for Kubernetes, plus AWS's 20 groups). Google Cloud, Azure and Kubernetes have 15 more groups, such as projects, VNets and namespaces, styled after each provider's own diagrams because draw.io has none. An unknown name is an error with suggestions, never a guess. For a service no library has, such as a SaaS, draw your own SVG or PNG file instead.
- **Editable output**
  The result is a native `.drawio` file you can open in draw.io or the VS Code extension.
- **Made for AI agents too**
  Compact YAML and strict validation let an agent write a diagram, check it, and fix it without guessing.
- **Multi-cloud and on-premises**
  Icons for AWS, Google Cloud, Azure and Kubernetes (`aws.ecs`, `gcp.cloud_run`, `azure.aks`, `k8s.pod`), plus provider-neutral icons (`general.server`) and on-premises equipment (`network.switch`), so one diagram can span clouds and data centers.

## Getting started

Requires Node.js 24 or later. PNG output also needs [draw.io Desktop](https://www.drawio.com/).

```sh
npx yaml2drawio guide                       # how to write the YAML
npx yaml2drawio build diagram.yaml          # writes diagram.drawio
npx yaml2drawio build diagram.yaml --png    # also renders diagram.png with draw.io Desktop
npx yaml2drawio build diagram.yaml -o docs/architecture.drawio
npx yaml2drawio build diagram.yaml --strict # exits with 1 if there are warnings
npx yaml2drawio validate diagram.yaml --strict --fail-unchecked # checks without writing files
npx yaml2drawio validate diagram.yaml --json # structured diagnostics for automation
npx yaml2drawio icons redis                 # search icon names
```

Errors point at the line and column to fix, for example `diagram.yaml:4:15: unknown key "icn" (did you mean "icon"?)`.
Lines that would run over an icon or a label are reported as warnings at the link, for example `diagram.yaml:21:5: warning: link api.s -> db.n crosses the label of "Data 10.0.20.0/24"`. The file is still written; `--strict` makes the exit code 1 so CI and AI agents can loop until it is clean. For `route: auto`, the output uses the checked path. Label bounds are estimated, so inspect the rendered diagram too.
If draw.io Desktop is not found, set `DRAWIO_CLI` to its executable.

With the default `route: auto`, `[api, db]` selects omitted endpoint sides automatically and checks the resulting route. Explicit sides such as `api.e` are preserved.

`validate` checks the same layout without changing output files. Add `--fail-unchecked` to fail on unchecked links (`route: drawio`), and `--json` for one report with diagnostic codes, locations and related ids. For icons in different groups, `align_with: other_id` aligns their centers across the layout direction (or choose `axis: x` / `axis: y`); see the [guide](docs/guide.md#alignment-across-groups).

### With an AI agent

`yaml2drawio guide` prints the whole YAML format, the workflow and layout tips as Markdown ([docs/guide.md](docs/guide.md)), so an agent that has never seen yaml2drawio can learn it from the CLI. For example:

> Draw our AWS architecture from the Terraform in `infra/` with `npx yaml2drawio`. Read `npx yaml2drawio guide` first.

For more than the format, install the agent skill. It covers reading Terraform, CloudFormation, CDK or a running account, what to leave out, and diagrams that span several clouds. It works with Claude Code, Codex, Cursor and other agents that support [Agent Skills](https://agentskills.io/):

```sh
npx skills add hiromu-kon/yaml2drawio
```

## Example

```yaml
direction: vertical
nodes:
  - group: aws.vpc
    label: Production VPC
    direction: vertical
    border:
      n: { id: igw, icon: aws.igw, label: IGW }
    children:
      - { id: alb, icon: aws.alb, label: ALB }
      - row:
          - { id: api, icon: aws.ecs, label: API }
          - { id: db, icon: aws.aurora, label: Aurora }
links:
  - [igw.s, alb.n]
  - [alb.s, api.n]
  - { from: api.e, to: db.w, style: dashed }
```

![The diagram generated from the YAML above](docs/images/quick-start.png)

### Several clouds in one diagram

![Google Cloud, Azure and a GKE cluster drawn by yaml2drawio](docs/images/multi-cloud.png)

<sub>Generated from [examples/multi-cloud.yaml](examples/multi-cloud.yaml). Each cloud is on its own draw.io layer, so it can be shown or hidden on its own.</sub>

More examples, with their diagrams, are in [examples/](examples/README.md).

### Editor support

Point your YAML file at the JSON Schema to get completion for keys, icon names and group names, and to see mistakes before you build. In VS Code this needs the [YAML extension](https://marketplace.visualstudio.com/items?itemName=redhat.vscode-yaml).

```yaml
# yaml-language-server: $schema=https://raw.githubusercontent.com/hiromu-kon/yaml2drawio/main/schema.json
```

## Comparison

|             | yaml2drawio                          | [awsdac](https://github.com/awslabs/diagram-as-code) | [Diagrams](https://github.com/mingrammer/diagrams) | [D2](https://github.com/terrastruct/d2) |
| ----------- | ------------------------------------ | ---------------------------------------------------- | -------------------------------------------------- | --------------------------------------- |
| Input       | YAML                                 | YAML                                                 | Python                                             | D2 language                             |
| Output      | `.drawio` (editable)                 | PNG                                                  | PNG, JPG, SVG, PDF, DOT                            | SVG, PNG, GIF, PDF, PPTX                |
| Layout      | Computed from nesting and order      | Computed from nesting and order                      | Graphviz                                           | Dagre, ELK or TALA                      |
| Cloud icons | AWS, Google Cloud, Azure, Kubernetes | AWS (extensible with definition files)               | AWS, Azure, GCP, Kubernetes and more               | Any image                               |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)

Icons are extracted from draw.io's sidebar definitions ([jgraph/drawio](https://github.com/jgraph/drawio)). The draw.io source code is Apache-2.0, but its icon sets and stencil libraries come with [extra terms](https://github.com/jgraph/drawio#license) that bar their use in Atlassian products and plugins without permission.
yaml2drawio is not affiliated with or endorsed by draw.io Ltd or draw.io AG.
