import {type ReactElement} from 'react'
import {View} from 'react-native'
import {msg} from '@lingui/core/macro'
import {useLingui} from '@lingui/react'
import {Trans} from '@lingui/react/macro'

import {webLinks} from '#/lib/constants'
import {atoms as a, useTheme} from '#/alf'
import {InlineLinkText} from '#/components/Link'
import {Text} from '#/components/Typography'
import {type com} from '#/lexicons'

export const Policies = ({
  serviceDescription,
}: {
  serviceDescription: com.atproto.server.describeServer.$OutputBody
}) => {
  const t = useTheme()
  const {_} = useLingui()

  if (!serviceDescription) {
    return <View />
  }

  const tos = validWebLink(serviceDescription.links?.termsOfService) ?? webLinks.tos
  const pp = validWebLink(serviceDescription.links?.privacyPolicy) ?? webLinks.privacy

  const els: ReactElement<any> = (
    <Trans>
      By creating an account you agree to the{' '}
      <InlineLinkText
        label={_(msg`Read the Treemy Terms of Service`)}
        key="tos"
        to={tos}>
        Terms of Service
      </InlineLinkText>{' '}
      and{' '}
      <InlineLinkText
        label={_(msg`Read the Treemy Privacy Policy`)}
        key="pp"
        to={pp}>
        Privacy Policy
      </InlineLinkText>
      .
    </Trans>
  )

  return <Text style={[a.leading_snug, t.atoms.text_contrast_medium]}>{els}</Text>
}

function validWebLink(url?: string): string | undefined {
  return url && (url.startsWith('http://') || url.startsWith('https://'))
    ? url
    : undefined
}
