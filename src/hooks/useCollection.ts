import {useQuery, useMutation, useQueryClient} from '@tanstack/react-query';
import {supabase} from '../lib/supabase';
import {Collection} from '../lib/types';

const USE_MOCK_DATA = false;

const MOCK_COLLECTIONS: Collection[] = [
  {
    id: 'col-1',
    user_id: 'mock-user',
    name: '게이밍 노트북',
    emoji: '🎮',
    purpose_id: 'game',
    purpose_label: '고사양 게임용',
    purpose_description: 'AAA 타이틀, 스팀 게임',
    created_at: '2026-02-25T10:00:00Z',
    updated_at: '2026-02-28T09:00:00Z',
  },
  {
    id: 'col-2',
    user_id: 'mock-user',
    name: '아이폰 비교',
    emoji: '📱',
    purpose_id: 'daily',
    purpose_label: '일상용',
    purpose_description: 'SNS, 메신저, 웹서핑',
    created_at: '2026-02-20T10:00:00Z',
    updated_at: '2026-02-27T14:00:00Z',
  },
  {
    id: 'col-3',
    user_id: 'mock-user',
    name: '아이패드 필기용',
    emoji: '📝',
    purpose_id: 'note',
    purpose_label: '필기용',
    purpose_description: '수업 필기, 노트',
    created_at: '2026-02-18T10:00:00Z',
    updated_at: '2026-02-26T11:00:00Z',
  },
];

const COLLECTIONS_KEY = ['collections'];

export function useCollections() {
  return useQuery({
    queryKey: COLLECTIONS_KEY,
    queryFn: async (): Promise<Collection[]> => {
      if (USE_MOCK_DATA) return MOCK_COLLECTIONS;

      const {data, error} = await supabase
        .from('collections')
        .select('*')
        .order('updated_at', {ascending: false});

      if (error) throw error;
      return data || [];
    },
  });
}

export function useCollection(id: string | null) {
  return useQuery({
    queryKey: ['collection', id],
    queryFn: async (): Promise<Collection | null> => {
      if (USE_MOCK_DATA) {
        return MOCK_COLLECTIONS.find(c => c.id === id) || null;
      }

      if (!id) return null;
      const {data, error} = await supabase
        .from('collections')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateCollection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      name: string;
      emoji: string;
      purpose_id?: string;
      purpose_label?: string;
      purpose_description?: string;
    }) => {
      if (USE_MOCK_DATA) {
        const newCol: Collection = {
          id: 'col-new-' + Date.now(),
          user_id: 'mock-user',
          name: input.name,
          emoji: input.emoji,
          purpose_id: input.purpose_id || null,
          purpose_label: input.purpose_label || null,
          purpose_description: input.purpose_description || null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        return newCol;
      }

      const {data, error} = await supabase
        .from('collections')
        .insert(input)
        .select()
        .single();

      if (error) throw error;
      return data as Collection;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: COLLECTIONS_KEY});
    },
  });
}

export function useUpdateCollection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: Partial<Collection> & {id: string}) => {
      const {data, error} = await supabase
        .from('collections')
        .update({...updates, updated_at: new Date().toISOString()})
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as Collection;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({queryKey: COLLECTIONS_KEY});
      queryClient.invalidateQueries({queryKey: ['collection', data.id]});
    },
  });
}

export function useDeleteCollection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const {error} = await supabase.from('collections').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: COLLECTIONS_KEY});
    },
  });
}
