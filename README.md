# VisionSI: Do Self-Improving Vision-Language Agents Really Learn to See? Diagnosing and Mitigating Evidence Drift

[Project page](https://nanboy-ronan.github.io/VISIONSI/) · [Interactive demos](https://nanboy-ronan.github.io/VISIONSI/#blur-demo) · [BibTeX](#citation)

**VisionSI** is a method for improving the visual grounding of self-improving vision-language agents. It uses reliability-aware visual credit to select revisions to an agent's prompts, workflows, and reusable skills using answer labels and a frozen vision-language model.

The paper is under review. The preprint will be linked on the project page, and the research code will be released upon publication.

## Abstract

Self-improvement (SI) and recursive self-improvement (RSI) enable vision-language agents to evolve their harnesses, including prompts, workflows, and reusable skills, without updating model weights. But do these agents learn to see better, or merely to answer better? We identify evidence drift: answer-only harness optimization can improve answer accuracy while degrading the localization of reported visual evidence. Across three vision-language models (VLMs), 3.8 percentage points of GEPA's 7.3-point accuracy gain persist under whole-image blurring, suggesting that answer-only optimization can reward textual shortcuts rather than improved visual observation. To mitigate evidence drift, we introduce VisionSI, which integrates reliability-aware visual credit assignment into existing SI and RSI methods without bounding-box supervision. Whole-image and region-specific visual interventions estimate the reliability of model-generated visual references, determining how much credit is assigned to reference agreement during harness selection. An auxiliary Visual-Coherent Batch Sampler facilitates the learning of reusable visual instructions. Across four VLMs, five visual domains, and ten SI and RSI baselines, integrating VisionSI into GEPA and Hyperagents improves average answer accuracy by 8.3 and 12.3 percentage points, respectively, with corresponding gains of 10.8 and 8.3 points in mean evidence IoU. These findings highlight the importance of visual grounding beyond answer accuracy in self-improving multimodal agents.

## What is evidence drift?

An agent's *harness* is the set of prompts, workflows, and skills it uses to carry out a task. **Evidence drift** occurs when a retained harness revision improves answer accuracy while moving the agent's reported bounding boxes away from the relevant parts of the image. Answer-only optimization can retain such a revision because its score reflects answer correctness alone.

## How VisionSI assigns visual credit

![VisionSI framework showing how whole-image and reference-region blur determine the visual credit used to select harness revisions](website/static/images/main.png)

1. **Generate a reference region.** The frozen vision-language model proposes a bounding box for each training question given its correct answer.
2. **Measure reference reliability.** Whole-image blur estimates how much the model's support for the correct answer depends on the image. Blurring only the reference region estimates how much of that dependence the region captures.
3. **Score harness revisions.** VisionSI combines answer correctness with reliability-weighted overlap between the revision's reported boxes and the reference. An auxiliary Visual-Coherent Batch Sampler groups questions with similar visual needs so each group can learn a reusable visual instruction.

The paper integrates this scoring rule into GEPA for self-improvement and Hyperagents for recursive self-improvement. Harness optimization uses answer labels, and annotated boxes are reserved for evaluating reported evidence localization. The evaluation spans four frozen vision-language models and five visual question answering benchmarks, UMI-VQA, Super-CLEVR, EarthReason, DrivingVQA, and ScreenQA. [View the evaluation and full results](https://nanboy-ronan.github.io/VISIONSI/#results).

## Citation

```bibtex
@article{visionsi2026,
  title   = {VisionSI: Do Self-Improving Vision-Language Agents Really Learn to See? Diagnosing and Mitigating Evidence Drift},
  author  = {Anonymous Authors},
  journal = {Under review},
  year    = {2026}
}
```

## License

See [LICENSE](LICENSE).
