import { describe, expect, it } from 'vitest';
import { videoProductionState } from '@/features/server/video-production-state';

describe('video worker state presentation', () => {
  it.each([
    ['waiting-integration', '검토 영상 반영 대기'],
    ['integrating', '검토 영상 반영 작업 중'],
    ['integration-blocked', '영상 반영 중단 · 확인 필요'],
    ['waiting-assignment', '담당 작업 대기'],
    ['waiting-retry', '재시도 대기'],
    ['retry-overdue', '재시도 시각 경과 · 확인 필요'],
    ['heartbeat-stale', '작업 상태 갱신 지연'],
  ])('explains %s without calling it active production', (state, label) => {
    const result = videoProductionState(state, false);
    expect(result.label).toBe(label);
    expect(result.explanation).toBeTruthy();
    expect(result.label).not.toBe('제작 중');
  });
  it('does not claim that integration is successful or progressing', () => {
    expect(videoProductionState('waiting-integration', false).explanation).toContain('반영 성공을 뜻하지 않으며');
    expect(videoProductionState('waiting-integration', false).explanation).toContain('점검');
  });
  it.each(['unexpected-state', 'constructor', '__proto__'])('keeps unknown %s unknown', state => {
    expect(videoProductionState(state, false)).toEqual({ label: '작업 상태 확인 불가', explanation: null });
  });
  it('suppresses live explanations when the relay is stale', () => {
    expect(videoProductionState('waiting-integration', true)).toEqual({ label: '마지막 수신 상태', explanation: null });
  });
});
