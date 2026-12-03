import {useNavigationState} from '@react-navigation/native'

import {getTabState, TabState} from '#/lib/routes/helpers'

export function useNavigationTabState() {
  return useNavigationState(state => {
    const res = {
      isAtHome: getTabState(state, 'Home') !== TabState.Outside,
      isAtSearch: getTabState(state, 'Search') !== TabState.Outside,
      isAtAtmosphere: getTabState(state, 'Atmosphere') !== TabState.Outside,
      isAtFeeds: getTabState(state, 'Feeds') !== TabState.Outside,
      isAtLists: getTabState(state, 'Lists') !== TabState.Outside,
      isAtBookmarks: getTabState(state, 'Bookmarks') !== TabState.Outside,
      isAtSettings: getTabState(state, 'Settings') !== TabState.Outside,
      isAtNotifications:
        getTabState(state, 'Notifications') !== TabState.Outside,
      isAtMyProfile: getTabState(state, 'MyProfile') !== TabState.Outside,
      isAtShorts: getTabState(state, 'Shorts') !== TabState.Outside,
      isAtMessages: false,
    }

    if (
      !res.isAtHome &&
      !res.isAtSearch &&
      !res.isAtAtmosphere &&
      !res.isAtFeeds &&
      !res.isAtLists &&
      !res.isAtNotifications &&
      !res.isAtBookmarks &&
      !res.isAtSettings &&
      !res.isAtMyProfile &&
      !res.isAtShorts
    ) {
      res.isAtHome = true
    }
    return res
  })
}
