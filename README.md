# VisionSI

**VisionSI: Mitigating Evidence Drift in Self-Improving Vision-Language Agents through Reliability-Aware Visual Credit**

Project page: https://nanboy-ronan.github.io/VISIONSI/ (source in [`website/`](website/)). Code will be released upon publication.

## Overview

Self-improving vision-language agents evolve the prompts, workflows, and reusable skills around a frozen model using feedback from
previous executions. Selecting harness revisions by answer correctness alone can raise accuracy while the reported evidence boxes
drift away from the relevant image regions, a failure we call **evidence drift**.

VisionSI adds reliability-aware visual credit to the credit assignment of existing self-improvement (SI) and recursive
self-improvement (RSI) methods, without bounding-box supervision and without updating model weights:

- the frozen VLM proposes an answer-conditioned reference region for each training question;
- two blur interventions measure how much the answer depends on the image and how much of that dependence the reference captures;
- the resulting reliability weight scales the credit a candidate harness receives for boxes that agree with the reference;
- an auxiliary Visual-Coherent Batch Sampler groups questions with similar visual needs.

On GEPA (SI) and Hyperagents (RSI), across four VLMs and five visual domains, VisionSI improves average answer accuracy, gIoU and cIoU.

## Repository layout

```
website/            project page (deployed to GitHub Pages)
.github/workflows/  page deployment
```

## Citation

```bibtex
@article{visionsi2026,
  title   = {VisionSI: Mitigating Evidence Drift in Self-Improving
             Vision-Language Agents through Reliability-Aware Visual Credit},
  author  = {Anonymous Authors},
  journal = {Under review},
  year    = {2026}
}
```

## License

See [LICENSE](LICENSE).
