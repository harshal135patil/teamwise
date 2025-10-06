import { useInfiniteQuery } from '@tanstack/react-query'
import { Channel, KEYS, URL_KEYS } from '../constants'
import {
  AccountResponse,
  ChannelResponse,
  CustomFieldListResponse,
  FindChannelResponse,
  FindTeamResponse,
  Params,
  Reminder,
  ReminderApiResponse,
  SettingsResponse,
  TeamListResponse,
  TeamResponse,
  TeamSettingResponse,
  TeamsResponse,
} from '../types'
import get from './get'
import { useApiGet } from './hooks'
import { DashboardResponse, Message } from '../types/common'

const queries = {
  useGetTeamList: () =>
    useApiGet<TeamListResponse>([KEYS.GET_TEAM], () => get(URL_KEYS.Team.TeamList), { enabled: false }),

  useGetDashboard: () => useApiGet<DashboardResponse>([KEYS.DASHBOARD], () => get(URL_KEYS.Team.Dashboard)),

  useGetFindTeam: (params?: Params, options?: any) =>
    useApiGet<FindTeamResponse, Params>([KEYS.FIND_KEY, params], () => get(URL_KEYS.Team.FindTeam, params), {
      ...options,
    }),

  useGetSettings: () => useApiGet<SettingsResponse>([KEYS.SETTINGS], () => get(URL_KEYS.Settings.GetSettings)),

  // useGetTeamList: () => useApiGet<TeamListResponse>([KEYS.GET_TEAM], () => get(URL_KEYS.Team.TextList)),

  useGetTeamMembersList: (params?: Params, options?: any) =>
    useApiGet<TeamsResponse>([KEYS.ALL_USERS, params], () => get(URL_KEYS.Team.GetAllTeamsMemberList, params), {
      ...options,
    }),

  useGetUserDetails: (options?: any) =>
    useApiGet<AccountResponse>([KEYS.USER], () => get(URL_KEYS.Profile.Details), options),

  useGetTeamDetails: (options?: any) =>
    useApiGet<TeamResponse>([KEYS.GET_CURRENT_TEAM], () => get(URL_KEYS.Team.CurrentTeam), options),

  useGetCustomFieldList: (params?: Params) =>
    useApiGet<CustomFieldListResponse>([KEYS.GET_CUSTOM_FIELD, params], () =>
      get(URL_KEYS.Team.GetAllCustomFieldList, params),
    ),
  useGetTeamSetting: (options?: any) =>
    useApiGet<TeamSettingResponse>([KEYS.TEAM_SETTING], () => get(URL_KEYS.Team.GetAllTeamSetting), options),

  // Chat
  useGetConversations: () => useApiGet<any>([KEYS.GET_CONVERSATIONS], () => get(URL_KEYS.Chat.GetConversations)),
  useGetMutedChats: () => useApiGet<any>([KEYS.GET_MUTED_CHATS], () => get(URL_KEYS.Chat.GetMutedChats)),

  useGetChannelsByTeam: (params?: Params, options?: any) =>
    useApiGet<ChannelResponse, Params>(
      [KEYS.GET_TEAM_CHANNELS, params],
      () => get(URL_KEYS.Chat.GetTeamChannels, params),
      {
        ...options,
      },
    ),
  useGetChannelById: (params?: Params, options?: any) =>
    useApiGet<FindChannelResponse, Params>(
      [KEYS.GET_TEAM_CHANNELS, params],
      () => get((URL_KEYS.Channel.GetChannel as string).replace(':id', String(params?.id ?? '')), params),
      { ...options },
    ),
  useGetChannelMembers: (params?: Params, options?: any) =>
    useApiGet<ChannelResponse, Params>(
      [KEYS.GET_CHANNEL_MEMBERS, params],
      () => get(URL_KEYS.Channel.GetChannelMembers, params),
      { ...options },
    ),
  useGetMessageById: (params?: Params, options?: any) =>
    useApiGet<{ message: Message }, Params>(
      [KEYS.GET_MESSAGE_BY_ID, params],
      () => get((URL_KEYS.Chat.GetMessageById as string).replace(':id', String(params?.id ?? '')), params),
      { ...options },
    ),

  useGetMessages: (params: Params | any, options: any) =>
    useApiGet<any>(
      [KEYS.GET_MESSAGES, params],
      () =>
        get(URL_KEYS.Chat.GetMessages, {
          recipient_id: params?.type != Channel ? params?.id : null,
          channel_id: params?.type == Channel ? params?.id : null,
        }),
      { ...options },
    ),
  useGetMessagesInfinite: (chatParams: any) => {
    return useInfiniteQuery({
      queryKey: ['messages', chatParams?.id, chatParams?.type],
      queryFn: async ({ pageParam = 0 }) => {
        const response: any = await get(URL_KEYS.Chat.GetMessages, {
          recipient_id: chatParams?.type !== 'channel' ? chatParams?.id : null,
          channel_id: chatParams?.type === 'channel' ? chatParams?.id : null,
          limit: 50,
          offset: pageParam,
          // me_chat: chatParams.type == 'me',
          filter: chatParams.filter || null,
        })

        return {
          messages: response?.messages || [],
          nextOffset: response.nextOffset,
          hasMore: response.hasMore,
          isFirstPage: pageParam === 0,
          offset: pageParam,
        }
      },
      initialPageParam: 0,
      getNextPageParam: (lastPage) => {
        return lastPage.hasMore ? lastPage.nextOffset : undefined
      },
      enabled: !!chatParams?.id,
      staleTime: 0,
      // staleTime: 5 * 60 * 1000,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      retry: 2,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    })
  },

  useGetSpecialMessagesInfinite: (chatParams: any) => {
    return useInfiniteQuery({
      queryKey: [KEYS.SPECIAL_MESSAGES, chatParams?.id, chatParams?.type],
      queryFn: async ({ pageParam = 0 }) => {
        const response: any = await get(URL_KEYS.Chat.GetMessages, {
          recipient_id: chatParams?.type !== 'channel' ? chatParams?.id : null,
          channel_id: chatParams?.type === 'channel' ? chatParams?.id : null,
          limit: 2,
          offset: pageParam,
          // me_chat: chatParams.type == 'me',
          filter: chatParams.filter || null,
        })

        return {
          messages: response?.messages || [],
          nextOffset: response.nextOffset,
          hasMore: response.hasMore,
          isFirstPage: pageParam === 0,
          offset: pageParam,
        }
      },
      initialPageParam: 0,
      getNextPageParam: (lastPage) => {
        return lastPage.hasMore ? lastPage.nextOffset : undefined
      },
      enabled: !!chatParams?.id,
      staleTime: 5,
      // staleTime: 5 * 60 * 1000,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      retry: 2,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    })
  },

  useSearchMessages: (searchParams: any) => {
    return useInfiniteQuery({
      queryKey: [
        KEYS.SEARCH_MESSAGES,
        searchParams?.query,
        searchParams?.scope,
        searchParams?.channel_id,
        searchParams?.recipient_id,
        searchParams?.sender_id,
      ],
      queryFn: async ({ pageParam = 0 }) => {
        const response: any = await get(URL_KEYS.Chat.SearchMessages, {
          query: searchParams?.query,
          scope: searchParams?.scope, // "channel" or "dm"
          channel_id: searchParams?.scope === 'channel' ? searchParams?.channel_id : null,
          recipient_id: searchParams?.scope === 'dm' ? searchParams?.recipient_id : null,
          sender_id: searchParams?.sender_id || null,
          limit: searchParams?.limit || 20,
          offset: pageParam,
        })

        // Extract pagination data from the backend response
        const pagination = response?.pagination || {}
        const currentOffset = pagination.offset || pageParam
        const limit = pagination.limit || searchParams?.limit || 20

        return {
          messages: response?.messages || [],
          nextOffset: currentOffset + limit, // Calculate next offset
          hasMore: pagination.hasMore || false, // Get hasMore from pagination object
          isFirstPage: pageParam === 0,
          offset: currentOffset,
          total: pagination.total || 0,
        }
      },
      initialPageParam: 0,
      getNextPageParam: (lastPage) => {
        // Return next offset only if there are more results
        return lastPage.hasMore ? lastPage.nextOffset : undefined
      },
      enabled: !!searchParams?.query && searchParams?.query.length >= 1,
      staleTime: 5 * 1000,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      retry: 2,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    })
  },

  // useSearchMessages: (searchParams: any) => {
  //   return useInfiniteQuery({
  //     queryKey: [
  //       KEYS.SEARCH_MESSAGES,
  //       searchParams?.query,
  //       searchParams?.scope,
  //       searchParams?.channel_id,
  //       searchParams?.recipient_id,
  //     ],
  //     queryFn: async ({ pageParam = 0 }) => {
  //       const response: any = await get(URL_KEYS.Chat.SearchMessages, {
  //         query: searchParams?.query,
  //         scope: searchParams?.scope, // "channel" or "dm"
  //         channel_id: searchParams?.scope === 'channel' ? searchParams?.channel_id : null,
  //         recipient_id: searchParams?.scope === 'dm' ? searchParams?.recipient_id : null,
  //         limit: searchParams?.limit,
  //         offset: pageParam,
  //       })

  //       return {
  //         messages: response?.messages || [],
  //         nextOffset: response?.nextOffset,
  //         hasMore: response?.hasMore,
  //         isFirstPage: pageParam === 0,
  //         offset: pageParam,
  //       }
  //     },
  //     initialPageParam: 0,
  //     getNextPageParam: (lastPage) => {
  //       return lastPage.hasMore ? lastPage.nextOffset : undefined
  //     },
  //     enabled: !!searchParams?.query && searchParams?.query.length >= 1,
  //     staleTime: 5 * 1000,
  //     refetchOnMount: false,
  //     refetchOnWindowFocus: false,
  //     refetchOnReconnect: true,
  //     retry: 2,
  //     retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  //   })
  // },

  // useSearchMessages: (params: Params, options?: any) =>
  //   useApiGet<any>([KEYS.SEARCH_MESSAGES, params], () => get(URL_KEYS.Chat.SearchMessages, params), { ...options }),

  useGetReminders: () =>
    useApiGet<Reminder[]>([KEYS.GET_REMINDERS], async () => {
      const response = await get<ReminderApiResponse>(URL_KEYS.Reminders.GetReminder)
      return response.data
    }),

  useGetAllFiles: (params: Params, options?: any) =>
    useApiGet<any>(
      [KEYS.GET_ALL_FILES, params],
      () =>
        get(URL_KEYS.Chat.GetAllFiles, {
          recipient_id: params?.type !== 'channel' ? params?.id : null,
          channel_id: params?.type === 'channel' ? params?.id : null,
          file_type: params?.file_type || null,
        }),
      { ...options },
    ),
}

export default queries
