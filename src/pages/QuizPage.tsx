import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { questionnaireBlueprint } from "../data/questionnaire";
import { formatTimeSlots } from "../features/matching/labels";
import { useMatching } from "../features/matching/matchingContext";
import type {
  QuestionnaireOption,
  QuestionnaireResponse,
  QuestionnaireStep,
} from "../features/matching/types";
import { usePageTitle } from "../hooks/usePageTitle";

const weeklyHoursByOptionId = {
  "hours-3": 3,
  "hours-5": 5,
  "hours-7": 7,
} as const;

function toggleArrayValue<T extends string>(values: T[], nextValue: T) {
  if (values.length === 1 && values.includes(nextValue)) {
    return values;
  }

  return values.includes(nextValue)
    ? values.filter((item) => item !== nextValue)
    : [...values, nextValue];
}

function getSelectedCount(step: QuestionnaireStep, questionnaire: QuestionnaireResponse) {
  switch (step.id) {
    case "interests":
      return questionnaire.interests.length;
    case "skillLevel":
      return questionnaire.skillLevel ? 1 : 0;
    case "weeklyHours":
      return questionnaire.weeklyHours ? 1 : 0;
    case "goals":
      return questionnaire.goals.length;
    case "personality":
      return questionnaire.personality.length;
    case "timePreference":
      return questionnaire.timePreference.length;
    case "freeText":
      return questionnaire.freeText.trim().length > 0 ? 1 : 0;
    default:
      return 0;
  }
}

function isStepComplete(step: QuestionnaireStep, questionnaire: QuestionnaireResponse) {
  return getSelectedCount(step, questionnaire) > 0;
}

function isOptionSelected(
  step: QuestionnaireStep,
  option: QuestionnaireOption,
  questionnaire: QuestionnaireResponse,
) {
  switch (step.id) {
    case "interests":
      return questionnaire.interests.includes(
        option.label as QuestionnaireResponse["interests"][number],
      );
    case "skillLevel":
      return questionnaire.skillLevel === option.id;
    case "weeklyHours":
      return (
        questionnaire.weeklyHours ===
        weeklyHoursByOptionId[option.id as keyof typeof weeklyHoursByOptionId]
      );
    case "goals":
      return questionnaire.goals.includes(option.label as QuestionnaireResponse["goals"][number]);
    case "personality":
      return questionnaire.personality.includes(
        option.label as QuestionnaireResponse["personality"][number],
      );
    case "timePreference":
      return questionnaire.timePreference.includes(
        option.id as QuestionnaireResponse["timePreference"][number],
      );
    default:
      return false;
  }
}

export function QuizPage() {
  usePageTitle("智能测评");

  const navigate = useNavigate();
  const { questionnaire, updateQuestionnaire } = useMatching();
  const [currentStep, setCurrentStep] = useState(0);

  const steps = questionnaireBlueprint;
  const stepInfo = steps[currentStep] || steps[0];
  const progress = ((currentStep + 1) / steps.length) * 100;
  const completedSteps = steps.filter((step) => isStepComplete(step, questionnaire)).length;
  const canContinue = isStepComplete(stepInfo, questionnaire);

  function handleNext() {
    if (!canContinue) {
      return;
    }

    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
      return;
    }

    navigate("/persona");
  }

  function handlePrev() {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  }

  function handleOptionClick(option: QuestionnaireOption) {
    switch (stepInfo.id) {
      case "interests":
        updateQuestionnaire({
          interests: toggleArrayValue(
            questionnaire.interests,
            option.label as QuestionnaireResponse["interests"][number],
          ),
        });
        return;
      case "skillLevel":
        updateQuestionnaire({
          skillLevel: option.id as QuestionnaireResponse["skillLevel"],
        });
        return;
      case "weeklyHours":
        updateQuestionnaire({
          weeklyHours: weeklyHoursByOptionId[option.id as keyof typeof weeklyHoursByOptionId],
        });
        return;
      case "goals":
        updateQuestionnaire({
          goals: toggleArrayValue(
            questionnaire.goals,
            option.label as QuestionnaireResponse["goals"][number],
          ),
        });
        return;
      case "personality":
        updateQuestionnaire({
          personality: toggleArrayValue(
            questionnaire.personality,
            option.label as QuestionnaireResponse["personality"][number],
          ),
        });
        return;
      case "timePreference":
        updateQuestionnaire({
          timePreference: toggleArrayValue(
            questionnaire.timePreference,
            option.id as QuestionnaireResponse["timePreference"][number],
          ),
        });
        return;
      default:
        return;
    }
  }

  function handleTextSuggestion(suggestion: string) {
    const nextValue = questionnaire.freeText.includes(suggestion)
      ? questionnaire.freeText
      : [questionnaire.freeText.trim(), suggestion].filter(Boolean).join("；");

    updateQuestionnaire({
      freeText: nextValue,
    });
  }

  return (
    <div className="min-h-screen bg-canvas pb-20 pt-10 text-ink lg:pt-14">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 lg:grid-cols-[1.15fr_0.85fr] lg:px-6">
        <section className="overflow-hidden rounded-5xl border border-line/70 bg-surface/90 shadow-panel backdrop-blur">
          <div className="border-b border-line/60 px-6 py-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display text-xs uppercase tracking-[0.34em] text-accent">
                  Smart Intake
                </p>
                <h1 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">
                  三分钟完成你的社团匹配测评
                </h1>
              </div>
              <div className="rounded-[1.6rem] border border-line/70 bg-white/80 px-4 py-3 text-right">
                <p className="text-xs uppercase tracking-[0.24em] text-muted">Completed</p>
                <p className="mt-1 font-display text-3xl">
                  {completedSteps}/{steps.length}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.24em] text-muted">
                <span>
                  Step {currentStep + 1} / {steps.length}
                </span>
                <span>答案自动保存在当前浏览器</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-line/45">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          <div className="px-6 py-7 lg:px-8 lg:py-8">
            <div className="max-w-3xl">
              <p className="text-xs uppercase tracking-[0.28em] text-muted">
                {stepInfo.inputType === "multiple"
                  ? "可多选"
                  : stepInfo.inputType === "single"
                    ? "单选题"
                    : "自由补充"}
              </p>
              <h2 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">
                {stepInfo.title}
              </h2>
              <p className="mt-4 text-base leading-8 text-muted">{stepInfo.description}</p>
            </div>

            {stepInfo.inputType === "text" ? (
              <div className="mt-8 grid gap-4">
                <label className="grid gap-2">
                  <span className="text-xs uppercase tracking-[0.24em] text-muted">
                    想补充给匹配引擎和 AI 的一句话
                  </span>
                  <textarea
                    value={questionnaire.freeText}
                    onChange={(event) => updateQuestionnaire({ freeText: event.target.value })}
                    rows={5}
                    placeholder="例如：希望加入一个能做出作品、但不会长期挤压课业节奏的社团。"
                    className="min-h-[140px] rounded-[1.8rem] border border-line/80 bg-white px-5 py-4 text-sm leading-7 text-ink outline-none transition focus:border-accent"
                  />
                </label>

                <div className="rounded-[1.8rem] border border-line/70 bg-surface-strong p-5">
                  <p className="text-xs uppercase tracking-[0.24em] text-muted">快速补全</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {stepInfo.features.map((feature) => (
                      <button
                        key={feature}
                        type="button"
                        onClick={() => handleTextSuggestion(feature)}
                        className="rounded-full border border-line/80 bg-white px-4 py-2 text-sm text-ink transition hover:border-accent hover:text-accent"
                      >
                        {feature}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div
                className={`mt-8 grid gap-4 ${
                  stepInfo.inputType === "multiple" ? "sm:grid-cols-2" : ""
                }`}
              >
                {stepInfo.options?.map((option) => {
                  const selected = isOptionSelected(stepInfo, option, questionnaire);

                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleOptionClick(option)}
                      className={`group rounded-[2rem] border p-5 text-left transition-all ${
                        selected
                          ? "border-accent/35 bg-accent-soft shadow-float"
                          : "border-line/70 bg-white/80 hover:border-accent/25 hover:-translate-y-1"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-xl leading-tight text-ink">{option.label}</p>
                          <p className="mt-3 text-sm leading-7 text-muted">{option.hint}</p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-2 text-xs uppercase tracking-[0.2em] ${
                            selected
                              ? "bg-accent text-white"
                              : "border border-line/80 bg-surface text-muted"
                          }`}
                        >
                          {selected ? "已选择" : stepInfo.inputType === "multiple" ? "可加选" : "选择"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-8 flex items-center justify-between border-t border-line/55 pt-7">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentStep === 0}
                className={`rounded-full px-5 py-3 text-sm font-medium transition ${
                  currentStep === 0
                    ? "cursor-not-allowed opacity-40"
                    : "border border-line/80 bg-white/80 text-muted hover:border-accent hover:text-ink"
                }`}
              >
                上一步
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={!canContinue}
                className="rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-white shadow-float transition hover:-translate-y-1 hover:bg-ink/92 disabled:cursor-not-allowed disabled:bg-ink/35"
              >
                {currentStep < steps.length - 1 ? "继续下一题" : "生成我的画像"}
              </button>
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <section className="rounded-5xl border border-line/70 bg-surface/88 p-6 shadow-panel">
            <p className="font-display text-xs uppercase tracking-[0.32em] text-muted">
              Answer Snapshot
            </p>
            <div className="mt-4 grid gap-3">
              <div className="rounded-[1.5rem] border border-line/70 bg-white/80 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.24em] text-muted">兴趣方向</p>
                <p className="mt-2 text-sm leading-7 text-ink">
                  {questionnaire.interests.join(" / ")}
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-line/70 bg-white/80 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.24em] text-muted">成长目标</p>
                <p className="mt-2 text-sm leading-7 text-ink">{questionnaire.goals.join(" / ")}</p>
              </div>
              <div className="rounded-[1.5rem] border border-line/70 bg-white/80 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.24em] text-muted">可投入时间</p>
                <p className="mt-2 text-sm leading-7 text-ink">
                  每周约 {questionnaire.weeklyHours} 小时，偏好 {formatTimeSlots(questionnaire.timePreference)}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-5xl border border-line/70 bg-white/85 p-6 shadow-panel">
            <p className="font-display text-xs uppercase tracking-[0.32em] text-muted">
              What Happens Next
            </p>
            <div className="mt-4 grid gap-3">
              {[
                "1. 当前答案会实时生成你的画像标签和雷达图。",
                "2. 推荐页会基于同一份答案重新计算 Top 5 结果。",
                "3. 你在详情页报名时，会把当下的匹配快照同步进我的申请和社团侧候选池。",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-[1.4rem] border border-line/70 bg-surface px-4 py-3 text-sm leading-7 text-ink"
                >
                  {item}
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
