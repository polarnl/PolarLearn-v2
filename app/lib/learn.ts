// PolarLearn: A free and open-source learning platform.
// Copyright(C) 2024-2026 PolarNL Group
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU Affero General Public License as
// published by the Free Software Foundation, either version 3 of the
// License, or (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU Affero General Public License for more details.
//
// You should have received a copy of the GNU Affero General Public License
// along with this program.  If not, see <http://www.gnu.org/licenses/>.

import { z } from "zod";
import type { ListItem } from "./list";
import { t } from "~/i18n";
import {
  GraduationCap,
  PencilLine,
  Lightbulb,
  CheckSquare,
} from "lucide-react";

export const modes = z.enum(["test", "hint", "multiplechoice", "learn"]);

export const queueQuestion = z.object({
  id: z.string(),
  type: modes,
  question: z.string(),
  answer: z.array(z.string()), // correct answer(s)
  decoys: z.array(z.string()).optional(),
});
export const queueSchema = z.array(queueQuestion);
export type QueueQuestion = z.infer<typeof queueQuestion>;

export const answerLogEntrySchema = z.object({
  question: z.string(),
  answer: z.string(),
  isCorrect: z.boolean(),
  timestamp: z.number(),
  questionText: z.string().optional(),
  correctAnswer: z.string().optional(),
  questionType: modes.optional(),
});

export const answerLogSchema = z.array(answerLogEntrySchema);

function shuffleArray<T>(values: T[]): T[] {
  const shuffled = [...values];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));

    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

export function generateHint(answer: string): string {
  return answer
    .split(/(\s+)/)
    .map((segment) => {
      if (/^\s+$/.test(segment)) {
        return segment;
      }

      if (segment.length <= 1) {
        return segment;
      }

      return `${segment.charAt(0)}${"_".repeat(Math.max(2, segment.length - 1))}`;
    })
    .join("");
}

const normalizeAnswer = (answer: string) => answer.trim().toLowerCase();
const maxChoiceSyntaxOperators = 10;

function expandAnswerPart(answer: string): string[] {
  const optional = answer.match(/\(([^()]*)\)/);
  if (optional?.index !== undefined) {
    const before = answer.slice(0, optional.index);
    const after = answer.slice(optional.index + optional[0].length);

    return [
      ...expandAnswerPart(`${before}${after}`),
      ...expandAnswerPart(`${before}${optional[1]}${after}`),
    ];
  }

  const choices = answer.match(/\{([^{}]*)\}/);
  if (choices?.index !== undefined) {
    const before = answer.slice(0, choices.index);
    const after = answer.slice(choices.index + choices[0].length);

    return choices[1]
      .split(",")
      .flatMap((choice) => expandAnswerPart(`${before}${choice}${after}`));
  }

  return [answer];
}

const expandAnswerSyntax = (answer: string) => [
  ...new Set([answer, ...answer.split("/").flatMap(expandAnswerPart)]),
];

export function matchesAnswer(answer: string, expectedAnswers: string[]): boolean {
  const normalized = normalizeAnswer(answer);
  return expectedAnswers.some((expected) =>
    expandAnswerSyntax(expected).some((option) => normalizeAnswer(option) === normalized),
  );
}

export function prepareQuestionChoices(question: QueueQuestion): QueueQuestion {
  if (question.type !== "multiplechoice") return question;

  const { decoys: candidates, ...prompt } = question;
  const hasComplexAnswer = question.answer.some((answer) =>
    /[({]/.test(answer) && (answer.match(/[({,]/g)?.length ?? 0) > maxChoiceSyntaxOperators,
  );
  if (hasComplexAnswer) return { ...prompt, type: "test" };

  const seen = new Set(question.answer.flatMap(expandAnswerSyntax).map(normalizeAnswer));
  const decoys: string[] = [];
  for (const decoy of candidates ?? []) {
    const normalized = normalizeAnswer(decoy);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    decoys.push(decoy);
    if (decoys.length === 3) break;
  }

  if (decoys.length === 0 && question.answer[0]?.trim()) {
    return { ...prompt, type: "test" };
  }
  return { ...prompt, decoys };
}

export function createLearningQueue(
  items: ListItem[],
  mode: z.infer<typeof modes>,
  ask: "q" | "a" | "both" = "q",
): z.infer<typeof queueSchema> {
  const queue: z.infer<typeof queueSchema> = [];
  const directions = ask === "both" ? (["q", "a"] as const) : ([ask] as const);

  for (const direction of directions) {
    const getQuestion = (item: ListItem) => direction === "a" ? item.answer : item.question;
    const getAnswer = (item: ListItem) => direction === "a" ? item.question : item.answer;

    for (const item of items) {
      const pair = { question: getQuestion(item), answer: [getAnswer(item)] };

      if (mode === "learn" || mode === "test") {
        queue.push({ ...pair, type: "test", id: crypto.randomUUID() });
      }
      if (mode === "learn" || mode === "hint") {
        queue.push({ ...pair, type: "hint", id: crypto.randomUUID() });
      }
      if (mode === "learn" || mode === "multiplechoice") {
        const decoys = items.filter((other) => other.id !== item.id).map(getAnswer);
        const choice = prepareQuestionChoices({
          ...pair,
          type: "multiplechoice",
          id: crypto.randomUUID(),
          decoys: shuffleArray(decoys),
        });
        if (mode === "multiplechoice" || choice.type === "multiplechoice") {
          queue.push(choice);
        }
      }
    }
  }

  return shuffleArray(queue);
}

export const learningModes = [
  {
    mode: "learn" as const,
    title: t("learn.modes.learn"),
    icon: GraduationCap,
  },
  {
    mode: "test" as const,
    title: t("learn.modes.test"),
    icon: PencilLine,
  },
  {
    mode: "hint" as const,
    title: t("learn.modes.hint"),
    icon: Lightbulb,
  },
  {
    mode: "multiplechoice" as const,
    title: t("learn.modes.multiplechoice"),
    icon: CheckSquare,
  },
] as const;

export const listPrefsSchema = z.record(
  z.string(),
  z.object({
    ask: z.enum(["q", "a", "both"]),
  }),
);

export type listPrefs = z.infer<typeof listPrefsSchema>;
