import {useState} from 'react'
import {AccessibilityInfo, Platform, View} from 'react-native'
import Animated, {FadeIn} from 'react-native-reanimated'
import * as ExpoClipboard from 'expo-clipboard'
import {useLingui} from '@lingui/react/macro'

import {shareUrl} from '#/lib/sharing'
import {atoms as a, useTheme} from '#/alf'
import {type DialogControlProps} from '#/components/Dialog'
import {ChainLink_Stroke2_Corner0_Rounded as ChainLinkIcon} from '#/components/icons/ChainLink'
import {DotGrid3x1_Stroke2_Corner0_Rounded as DotsIcon} from '#/components/icons/DotGrid'
import {Warning_Stroke2_Corner0_Rounded as WarningIcon} from '#/components/icons/Warning'
import * as Menu from '#/components/Menu'
import * as Toast from '#/components/Toast'
import {Text} from '#/components/Typography'
import {useAnalytics} from '#/analytics'
import {IS_IOS} from '#/env'
import {type ShareAction, type ShareAppTile, ShareRow} from './ShareRow'
import {type ShareSubject} from './types'
import {useInstalledSharePlatforms} from './useInstalledSharePlatforms'

type ShareSheetProps = {
  subject: ShareSubject
  /** Extra actions after "Copy link", e.g. a post's Save toggle. */
  actions?: ShareAction[]
  /**
   * Brand tiles before the installed apps, e.g. a post's Instagram Story.
   * Hidden with the apps for logged-in-only subjects.
   */
  appTiles?: ShareAppTile[]
  /**
   * Runs when it's shared to an app, copied or sent to the system share
   * sheet.
   */
  onShare?: () => void
  /** Legacy prop kept for caller compatibility (chat removed on Treemy). */
  onBeforeSendToChat?: () => void
  /** Shown at the bottom, e.g. developer options. */
  children?: React.ReactNode
}

/**
 * The share sheet, for opening with `control` from a button or another menu.
 * Native only.
 */
export function ShareSheet({
  control,
  ...props
}: {control: DialogControlProps} & ShareSheetProps) {
  return (
    <Menu.Root control={control}>
      <ShareSheetOuter {...props} />
    </Menu.Root>
  )
}

/**
 * The share sheet's content, for rendering inside an existing `Menu.Root`:
 * the apps installed on the device and actions like Copy link and the system
 * share sheet.
 */
export function ShareSheetOuter({
  subject,
  actions = [],
  appTiles = [],
  onShare = () => {},
  children,
}: ShareSheetProps) {
  const ax = useAnalytics()
  const {t: l} = useLingui()

  const {uri, authorDid, type: subjectType} = subject

  const onNativeShare = () => {
    ax.metric('share:press:nativeShare', {
      uri,
      authorDid,
      subjectType,
      entryPoint: 'ShareMenu',
      os: Platform.OS,
    })
    void shareUrl(subject.url).then(result => {
      if (!result) return
      ax.metric('share:nativeShare:result', {
        uri,
        authorDid,
        subjectType,
        entryPoint: 'ShareMenu',
        ...result,
      })
    })
    onShare()
  }

  const onCopyLink = async () => {
    ax.metric('share:press:copyLink', {uri, subjectType})
    if (IS_IOS) {
      // iOS only
      await ExpoClipboard.setUrlAsync(subject.url)
    } else {
      await ExpoClipboard.setStringAsync(subject.url)
    }
    Toast.show(l`Copied to clipboard`, {
      type: 'success',
    })
    onShare()
  }

  const allActions: ShareAction[] = [
    {
      id: 'copyLink',
      label: l`Copy link`,
      icon: ChainLinkIcon,
      onPress: () => void onCopyLink(),
    },
    ...actions,
    {
      id: 'more',
      label: l({
        message: 'More',
        comment:
          'Share menu item that opens the system share sheet with every other way to share',
      }),
      accessibilityLabel: l`More ways to share`,
      icon: DotsIcon,
      onPress: onNativeShare,
    },
  ]

  return (
    <Menu.Outer>
      <ShareSheetBody
        actions={allActions}
        appTiles={appTiles}
        subject={subject}
        onShare={onShare}>
        {children}
      </ShareSheetBody>
    </Menu.Outer>
  )
}

/**
 * Everything in the share sheet body.
 */
function ShareSheetBody({
  actions,
  appTiles,
  subject,
  onShare,
  children,
}: {
  actions: ShareAction[]
  /** Hidden with the apps for logged-in-only subjects. */
  appTiles: ShareAppTile[]
  subject: ShareSubject
  onShare: () => void
  children?: React.ReactNode
}) {
  const t = useTheme()

  return (
    <View style={[a.gap_lg, a.pt_sm]}>
      <View style={[a.gap_lg]}>
        <InstalledAppsShareRow
          // Logged-out viewers can't open it, so only link options show
          showApps={!subject.loggedInOnlyNotice}
          actions={actions}
          appTiles={subject.loggedInOnlyNotice ? [] : appTiles}
          subject={subject}
          onShare={onShare}
        />

        {subject.loggedInOnlyNotice && (
          <View
            style={[
              a.flex_row,
              a.align_center,
              a.justify_center,
              a.gap_xs,
              a.pb_xs,
            ]}>
            <WarningIcon size="sm" fill={t.atoms.text.color} />
            <Text style={[a.text_sm, a.leading_snug, t.atoms.text]}>
              {subject.loggedInOnlyNotice}
            </Text>
          </View>
        )}

        {children}
      </View>
    </View>
  )
}

/**
 * A toast inside the sheet. A real toast would be hidden behind the sheet.
 */
function PasteHint({message}: {message: string}) {
  return (
    <Animated.View
      entering={FadeIn.duration(150)}
      pointerEvents="none"
      style={[a.absolute, a.align_center, a.z_50, {left: 0, right: 0, top: 0}]}>
      <Toast.ToastConfigProvider id="sharePasteHint" type="success">
        <Toast.Outer>
          <Toast.Icon />
          <Toast.Text>{message}</Toast.Text>
        </Toast.Outer>
      </Toast.ToastConfigProvider>
    </Animated.View>
  )
}

/**
 * The share row with the installed apps filled in, plus its paste hint. Its
 * own component so it mounts with the sheet, which checks the installed apps
 * again and clears the hint on every open.
 */
function InstalledAppsShareRow({
  showApps,
  ...props
}: {
  showApps: boolean
} & Omit<
  React.ComponentProps<typeof ShareRow>,
  'platformIds' | 'onPasteHint'
>) {
  const installed = useInstalledSharePlatforms({enabled: showApps})
  const [pasteHint, setPasteHint] = useState<string>()
  return (
    <>
      {pasteHint && <PasteHint message={pasteHint} />}
      <ShareRow
        platformIds={(showApps && installed) || []}
        onPasteHint={message => {
          setPasteHint(message)
          AccessibilityInfo.announceForAccessibility(message)
        }}
        {...props}
      />
    </>
  )
}
