import {
  referenceErrors,
  type ReferenceRequest,
  type ReferenceResult,
  referenceValue,
} from '../../http/actions/reference.js';
import { type IntegrationOperationsInput, type Contract, administer } from '../../http/actions/integrationRequest.js';

export function sendNotification(
  input: IntegrationOperationsInput,
  req: ReferenceRequest,
  contract: Contract
): Promise<ReferenceResult> {
  return administer(input, req, contract, 'sendNotification', async ({ input, req, body }) => {
    const payload = body as Record<string, unknown>;
    if (
      !payload.to ||
      typeof payload.template !== 'string' ||
      !payload.template ||
      /[\\/]|\.\./.test(payload.template)
    ) {
      return referenceErrors(req, 400, [
        { detail: 'An error has occurred: a recipient and valid template name are required' },
      ]);
    }
    const options = input.email.evaluateProperties(
      {
        format: payload.format,
        from: payload.from,
        to: payload.to,
        cc: payload.cc,
        bcc: payload.bcc,
        subject: payload.subject,
        template: payload.template,
      },
      {},
      payload.data as Record<string, unknown> | undefined
    );
    if (!options.templateRendered) throw new Error('Template unavailable');
    const built = await referenceValue(options.templateRendered);
    if (built.status !== 200) throw new Error('Template failed');
    const replyTo =
      payload.otherSendOptions && typeof payload.otherSendOptions === 'object'
        ? Reflect.get(payload.otherSendOptions, 'replyTo')
        : undefined;
    const result = await referenceValue(
      input.email.sendMessage(
        options.toRendered,
        String(built.body),
        options.subjectRendered,
        options.fromRendered,
        options.formatRendered,
        options.ccRendered,
        options.bccRendered,
        typeof replyTo === 'string' ? { replyTo } : undefined
      )
    );
    if (!result.success) {
      req.observe?.({ emailProcessStepFailed: 'send' });
      throw new Error('Mail delivery failed');
    }
    const data = { message: result.msg, details: '' };

    return { data };
  });
}
