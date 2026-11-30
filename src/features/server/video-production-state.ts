const states: Record<string, string> = {
  running: '제작 중',
  'between-iterations': '다음 운동 준비 중',
  'waiting-integration': '검토 영상 반영 대기',
  integrating: '검토 영상 반영 작업 중',
  'integration-blocked': '영상 반영 중단 · 확인 필요',
  'waiting-assignment': '담당 작업 대기',
  'waiting-retry': '재시도 대기',
  'retry-overdue': '재시도 시각 경과 · 확인 필요',
  'heartbeat-stale': '작업 상태 갱신 지연',
  complete: '제작 완료', blocked: '자동 중단 · 원인 점검 필요',
  failed: '작업 오류', stopped: '중지됨', interrupted: '작업 연결 끊김',
  'prepared-awaiting-release': '제작 시작 대기', unknown: '작업 상태 확인 불가',
};

const explanations: Record<string, string> = {
  integrating: '검토된 영상을 등록하는 작업이 실행 중입니다. 등록 완료와 검증은 아직 확인되지 않았습니다.',
  'integration-blocked': '현재 영상 반영 작업에서 오류가 확인됐습니다. 작업 기록을 보존한 상태이며 원인을 해결해야 새 제작을 이어갈 수 있습니다.',
  'waiting-integration': '검토된 영상의 반영 작업으로 새 제작을 대기하고 있습니다. 반영 성공을 뜻하지 않으며, 이 상태가 오래 유지되면 반영 작업 기록을 점검해야 합니다.',
  'waiting-assignment': '다른 담당 작업이나 준비 자료를 기다리고 있습니다. 새 영상 제작은 아직 시작되지 않았습니다.',
  'waiting-retry': '실패한 작업을 보존하고 재시도 예정 시각을 기다리고 있습니다. 현재 제작 중인 상태는 아닙니다.',
  'retry-overdue': '재시도 예정 시각이 지났지만 시작 상태가 수신되지 않았습니다. 작업 기록을 확인해야 합니다.',
  'heartbeat-stale': '작업 프로세스는 확인되지만 최근 상태 갱신이 없습니다. 실제 제작 진행 여부를 확인해야 합니다.',
};

export function videoProductionState(state: string, stale: boolean) {
  if (stale) return { label: '마지막 수신 상태', explanation: null };
  return {
    label: Object.hasOwn(states, state) ? states[state] : states.unknown,
    explanation: Object.hasOwn(explanations, state) ? explanations[state] : null,
  };
}
