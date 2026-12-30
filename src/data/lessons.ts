import { PC_LESSONS_PART_1 } from './lessonsPart1';
import { PC_LESSONS_PART_2 } from './lessonsPart2';
import type { PcLesson } from '../types/pc';

export const PC_LESSONS: PcLesson[] = [...PC_LESSONS_PART_1, ...PC_LESSONS_PART_2];
