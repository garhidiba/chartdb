import { describe, expect, it } from 'vitest';
import { passkeyOptionsError } from '../auth';

describe('passkeyOptionsError', () => {
    it('explains when no passkey is registered', () => {
        expect(
            passkeyOptionsError({ error_code: 'webauthn_not_registered' })
        ).toBe(
            '등록된 패스키가 없습니다. 이메일/비밀번호로 로그인한 뒤 패스키를 등록하세요.'
        );
    });
});
