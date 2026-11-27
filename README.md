# Marketplace Operations Simulator

An independent portfolio prototype exploring capacity allocation, delivery reliability and quality control in a multilingual audio production marketplace. All records and financial assumptions are synthetic. This is not an ElevenLabs product and does not use its APIs or data.

## Business problem

A production marketplace must match incoming voice-over, dubbing and audiobook projects to qualified freelancers while meeting deadlines and maintaining quality. Increasing demand, uneven language capacity and limited review capacity create competing operational priorities.

## Run the demo

Open `index.html` in a browser (keep `model.js` in the same directory). No installation, credentials, or network connection required. For GitHub Pages, publish the repository root from the `main` branch.

## Features

- Adjust incoming demand, freelancer capacity, review effort and allocation strategy.
- Match projects to language-qualified freelancers with sufficient production hours.
- Track on-time delivery, assignment coverage, utilization and modeled contribution margin.
- Identify quality risks, unassigned work, review backlog and language bottlenecks.
- Compare balanced, cost-first and quality-first allocation; export project-level CSV data.

## Model and KPI definitions

The deterministic model generates projects in six languages. Each freelancer has 16 production hours available during the 48-hour planning window. The production allocator prioritizes the earliest deadlines and applies a strategy-specific score to eligible freelancers. A single reviewer handles ready projects by earliest deadline. Review duration is a configurable percentage of production hours. Quality is a synthetic freelancer score plus a hypothetical review-effort uplift, capped at 100; projects under 90 are flagged for rework (not simulated). No review means no accepted delivery.

- On-time delivery = accepted projects finished by deadline / all incoming projects.
- Assignment coverage = assigned projects / all incoming projects.
- Capacity utilization = allocated production hours / available production hours.
- Contribution margin = accepted project revenue minus allocated freelancer and completed review costs. This is not net profit. Revenue in the CSV is potential project revenue, not necessarily recognized revenue.

## Suggested experiment

1. Run the baseline: 100% demand, 100% supply, 20% review effort, balanced allocation.
2. Increase demand to 150% without increasing supply. Observe assignment coverage and on-time delivery.
3. Increase supply to 150%. Check whether review capacity becomes the next bottleneck.
4. Compare quality-first allocation and higher review effort. Discuss the delivery / quality / cost trade-off rather than optimizing one metric in isolation.

## Architecture

`index.html` is the browser UI. `model.js` contains a pure deterministic simulation function. `test.js` checks scenario invariants. All execution is local. There are no external dependencies.

## Tests

Run `node test.js` (Node.js 18+). The suite covers 81 scenario combinations, deterministic outputs, zero demand/supply, invalid input, capacity, language matching, and delivery invariants.

## Limitations and roadmap

This is an illustrative rule-based model, not a validated forecasting engine or generative AI system. It assumes a fixed language per freelancer, deterministic workloads, simplified availability and costs, a single reviewer, and no rework cycles. Future work: historical demand calibration, multi-skilled workers, configurable reviewer capacity, stochastic delivery risk and measured quality feedback. No real customer or employer data is included.

## Portfolio context

Created as an AI-assisted learning project to demonstrate operational problem framing, KPI design, scenario analysis and trade-off reasoning. The implementation is a prototype, not production software.
