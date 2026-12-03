import {useLingui} from '@lingui/react/macro'

import {useReportSubjectLabel} from '#/screens/ModerationInbox/components/hooks/useReportSubjectLabel'
import {type tools} from '#/lexicons'
import {PreviewContent} from './PreviewContent'

export function ChatSubjectPreview({
  report,
}: {
  report: Pick<
    tools.ozone.inbox.getReport.$OutputBody['report'],
    'subject' | 'record'
  >
}) {
  const {t: l} = useLingui()
  const title = useReportSubjectLabel(report.subject)

  return (
    <PreviewContent
      testID="moderationInboxChatPreview"
      title={title}
      metadataText={[l`Message content is not included in this report.`]}
    />
  )
}
