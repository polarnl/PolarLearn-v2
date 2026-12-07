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

import { describe, expect, it } from "vitest";
import { createLearningQueue } from "~/lib/learn";
import { createLearnStore } from "~/routes/app/session/store";

describe("multiple-choice questions", () => {
  it("uses only distinct wrong answers as choices", () => {
    const queue = createLearningQueue([
      { id: "1", question: "bicycle", answer: "fiets/(de ){fiets,velo}" },
      { id: "2", question: "bike", answer: " FIETS " },
      { id: "3", question: "cycle", answer: "de velo" },
      { id: "4", question: "car", answer: "auto" },
      { id: "5", question: "automobile", answer: "Auto" },
      { id: "6", question: "bus", answer: "bus" },
      { id: "7", question: "blank", answer: " " },
    ], "multiplechoice");

    const question = queue.find((item) => item.question === "bicycle");
    expect(question?.type).toBe("multiplechoice");
    expect(question?.decoys?.map((decoy) => decoy.toLowerCase()).sort()).toEqual(["auto", "bus"]);
  });

  it("keeps the configured direction and falls back when there is no distractor", () => {
    const items = [{ id: "1", question: "bike", answer: "fiets" }];
    expect(createLearningQueue(items, "multiplechoice", "a")).toEqual([
      expect.objectContaining({ type: "test", question: "fiets", answer: ["bike"] }),
    ]);
    expect(createLearningQueue(items, "learn", "both").map((question) => question.type).sort()).toEqual([
      "hint", "hint", "test", "test",
    ]);
  });

  it("keeps expansive answer syntax available as a typed question", () => {
    const answer = "fiets" + "(en)".repeat(12);
    const queue = createLearningQueue([
      { id: "1", question: "bicycle", answer },
      { id: "2", question: "car", answer: "auto" },
    ], "multiplechoice");

    expect(queue.find((item) => item.question === "bicycle")).toEqual(
      expect.objectContaining({ type: "test", answer: [answer] }),
    );
  });

  it("cleans up saved questions without losing their identity or progress", () => {
    const savedQuestion = {
      id: "saved",
      type: "multiplechoice" as const,
      question: "bike",
      answer: ["fiets/(de ){fiets,velo}"],
      decoys: ["FIETS", "de velo", "  "],
    };
    const previousAnswer = { question: "previous", answer: "auto", isCorrect: true, timestamp: 0 };
    const store = createLearnStore({ listId: "list", queue: [savedQuestion], answerLog: [previousAnswer] });

    expect(store.getState().getCurrentQuestion()).toEqual(
      expect.objectContaining({ id: "saved", type: "test", answer: savedQuestion.answer }),
    );
    expect(store.getState().getProgress()).toEqual({ completed: 1, total: 2, percentage: 50 });
    expect(store.getState().submitAnswer(" DE VELO ")).toBe(true);
    store.getState().dismissFeedback();
    expect(store.getState().isComplete).toBe(true);
    expect(store.getState().answerLog).toEqual([
      previousAnswer,
      expect.objectContaining({ question: "saved", isCorrect: true }),
    ]);
  });
});
