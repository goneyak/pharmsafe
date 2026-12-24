/**
 * 의견을 메일로 보낸다. 서버 없이 Web3Forms 가 받아 운영자 메일로 전달한다.
 * 이 키는 비밀이 아니다. 받는 메일 주소를 대신하는 이름이라 화면 코드에 있어도 된다.
 * https://docs.web3forms.com
 */
export const FEEDBACK_ACCESS_KEY = '27590d37-57e7-4565-b72d-321c5bb2b3d1';
export const FEEDBACK_MAX_LENGTH = 2000;

const ENDPOINT = 'https://api.web3forms.com/submit';
const TIMEOUT_MS = 15_000;

/** 메일 서비스가 받았다고 답했을 때만 true. 연결이 끊기거나 답이 이상하면 false. */
export async function sendFeedback(message: string): Promise<boolean> {
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: FEEDBACK_ACCESS_KEY,
        from_name: 'PharmSafe',
        subject: '[PharmSafe] 새 의견',
        message: message.trim(),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const result: unknown = await response.json();
    return response.ok && typeof result === 'object' && result !== null && 'success' in result && result.success === true;
  } catch {
    return false;
  }
}
