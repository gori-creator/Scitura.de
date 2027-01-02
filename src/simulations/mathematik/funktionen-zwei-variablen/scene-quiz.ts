/** Ansicht „Üben“: Aufgabe, Angaben, Antworten zum Antippen oder eine Zahl, Skizze und Fotos. */
import type { Rect } from '../../../sim-core';
import { drawQuiz as drawBoardQuiz, type QuizState as BoardQuizState } from '../../../sim-core/math-board';
import type { View } from './common';
import { drawSketch } from './sketch';
import type { Task } from './tasks';
import { drawTile } from './tiles';

export interface QuizState extends BoardQuizState {
  task: Task;
}

export const drawQuiz = (v: View, r: Rect, s: QuizState): void => drawBoardQuiz<Task['tiles'][number], NonNullable<Task['sketch']>, View>(v, r, { ...s, task: s.task }, { tile: drawTile, sketch: drawSketch, sketchFirst: true });
