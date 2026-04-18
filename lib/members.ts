import { supabase } from './supabase'

// Tipos atualizados conforme nova estrutura do banco
// A função específica por escala está apenas em setlist_members.funcao
// Não há mais função geral de referência na tabela members
export type Member = {
  id: string
  name: string
  email: string | null
  phone: string | null
  instrumentos: string[]  // Array de instrumentos
  is_active: boolean
  observations: string | null
  created_at: string
  updated_at: string
}

export type MemberInsert = Omit<Member, 'id' | 'created_at' | 'updated_at'>
export type MemberUpdate = Partial<MemberInsert>

export type SetlistMember = {
  id: string
  setlist_id: string
  member_id: string
  papel: string          // Vocalista, Instrumentista, Técnico, Reserva
  funcao: string         // Função específica nesta escala (Integrante, Vice-líder, Líder)
  created_at: string
  members?: Member
}

export type SetlistMemberInsert = Omit<SetlistMember, 'id' | 'created_at'>
export type SetlistMemberUpdate = Partial<SetlistMemberInsert>

export async function getMembers({
  activeOnly = true,
  instrumentos,
}: {
  activeOnly?: boolean
  instrumentos?: string
}) {
  let query = supabase
    .from('members')
    .select('*')
    .order('name')

  if (activeOnly) {
    query = query.eq('is_active', true)
  }

  if (instrumentos) {
    query = query.contains('instrumentos', [instrumentos])
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching members:', error)
    throw error
  }

  return data || []
}

export async function getMemberById(id: string) {
  const { data, error } = await supabase
    .from('members')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching member:', error)
    throw error
  }

  return data
}

export async function createMember(member: MemberInsert) {
  const { data, error } = await supabase
    .from('members')
    .insert([member])
    .select()
    .single()

  if (error) {
    console.error('Error creating member:', error)
    throw error
  }

  return data
}

export async function updateMember(id: string, updates: MemberUpdate) {
  const { data, error } = await supabase
    .from('members')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating member:', error)
    throw error
  }

  return data
}

export async function deleteMember(id: string) {
  const { error } = await supabase
    .from('members')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting member:', error)
    throw error
  }

  return true
}

// Funções para setlist_members
export async function getSetlistMembers(setlistId: string) {
  const { data, error } = await supabase
    .from('setlist_members')
    .select('*, members(*)')
    .eq('setlist_id', setlistId)
    .order('created_at')

  if (error) {
    console.error('Error fetching setlist members:', error)
    throw error
  }

  return data || []
}

export async function addMemberToSetlist(setlistId: string, memberId: string, papel: string = 'Instrumentista', funcao: string = 'Integrante') {
  console.log(`📝 addMemberToSetlist chamado: setlistId=${setlistId}, memberId=${memberId}, papel=${papel}, funcao=${funcao}`);
  
  const { data, error } = await supabase
    .from('setlist_members')
    .insert([{ setlist_id: setlistId, member_id: memberId, papel, funcao }])
    .select()
    .single()

  if (error) {
    console.error('Error adding member to setlist:', error)
    throw error
  }

  console.log(`✅ addMemberToSetlist sucesso: id=${data?.id}, funcao=${data?.funcao}`);
  return data
}

export async function removeMemberFromSetlist(setlistMemberId: string) {
  const { error } = await supabase
    .from('setlist_members')
    .delete()
    .eq('id', setlistMemberId)

  if (error) {
    console.error('Error removing member from setlist:', error)
    throw error
  }

  return true
}

export async function updateSetlistMemberPapel(setlistMemberId: string, papel: string) {
  console.log(`🔄 updateSetlistMemberPapel chamado: setlistMemberId=${setlistMemberId}, novo papel: ${papel}`);
  
  const { data, error } = await supabase
    .from('setlist_members')
    .update({ papel })
    .eq('id', setlistMemberId)
    .select()
    .maybeSingle()

  if (error) {
    console.error('❌ Erro ao atualizar papel:', error)
    throw error
  }

  console.log(`✅ Papel atualizado com sucesso:`, data);
  return data
}

export async function updateSetlistMemberFuncao(setlistMemberId: string, funcao: string) {
  try {
    console.log(`🔄 updateSetlistMemberFuncao chamado: setlistMemberId=${setlistMemberId}, nova função: ${funcao}`);
    
    // Primeiro, buscar o registro para obter setlist_id e member_id
    const { data: memberData, error: fetchError } = await supabase
      .from('setlist_members')
      .select('setlist_id, member_id')
      .eq('id', setlistMemberId)
      .maybeSingle()

    if (fetchError) {
      console.error('❌ Erro ao buscar registro:', fetchError)
      throw fetchError
    }

    if (!memberData) {
      console.error(`❌ Registro não encontrado com ID: ${setlistMemberId}`)
      throw new Error(`Registro não encontrado com ID: ${setlistMemberId}`)
    }

    console.log(`📋 Registro encontrado: setlist_id=${memberData.setlist_id}, member_id=${memberData.member_id}`);

    // Verificar quantos registros existem para este membro nesta escala
    const { data: existingRecords, error: checkError } = await supabase
      .from('setlist_members')
      .select('id, papel, funcao')
      .eq('setlist_id', memberData.setlist_id)
      .eq('member_id', memberData.member_id)

    if (checkError) {
      console.error('❌ Erro ao verificar registros existentes:', checkError)
      throw checkError
    }

    console.log(`📊 Registros existentes para este membro nesta escala: ${existingRecords?.length || 0}`);
    if (existingRecords) {
      existingRecords.forEach((record, index) => {
        console.log(`  ${index + 1}. ID: ${record.id}, Papel: ${record.papel}, Função: ${record.funcao}`);
      });
    }

    // Atualizar TODOS os registros deste membro nesta escala - SEM .select() para evitar erro
    console.log(`🔄 Atualizando TODOS os registros para funcao="${funcao}"...`);
    const { error } = await supabase
      .from('setlist_members')
      .update({ funcao })
      .eq('setlist_id', memberData.setlist_id)
      .eq('member_id', memberData.member_id)

    if (error) {
      console.error('❌ Erro ao atualizar função:', error)
      console.error('❌ Detalhes do erro:', error.message, error.details, error.hint)
      throw error
    }

    console.log(`✅ Atualizados registros com sucesso`);

    // Buscar os registros atualizados para retornar
    const { data: updatedData, error: fetchUpdatedError } = await supabase
      .from('setlist_members')
      .select('*')
      .eq('setlist_id', memberData.setlist_id)
      .eq('member_id', memberData.member_id)
      .limit(1)

    if (fetchUpdatedError) {
      console.error('❌ Erro ao buscar registros atualizados:', fetchUpdatedError)
      throw fetchUpdatedError
    }

    // Retorna o primeiro item ou null se não houver dados
    return updatedData && updatedData.length > 0 ? updatedData[0] : null
  } catch (error: any) {
    console.error('❌ Erro em updateSetlistMemberFuncao:', error.message)
    console.error('❌ Stack trace:', error.stack)
    throw error
  }
}

// Estatísticas
export async function getMemberStats() {
  const { data, error } = await supabase
    .from('member_participation_stats')
    .select('*')

  if (error) {
    console.error('Error fetching member stats:', error)
    throw error
  }

  return data || []
}

// Instrumentos disponíveis (agora podem ser múltiplos)
export const INSTRUMENTOS = [
  { value: 'Vocalista', label: 'Vocalista' },
  { value: 'Teclado', label: 'Teclado' },
  { value: 'Violão', label: 'Violão' },
  { value: 'Guitarra', label: 'Guitarra' },
  { value: 'Baixo', label: 'Baixo' },
  { value: 'Bateria', label: 'Bateria' },
  { value: 'Violino', label: 'Violino' },
  { value: 'Violoncelo', label: 'Violoncelo' },
  { value: 'Saxofone', label: 'Saxofone' },
  { value: 'Trompete', label: 'Trompete' },
  { value: 'Outro', label: 'Outro' },
]

// Funções disponíveis
export const FUNCOES = [
  { value: 'Integrante', label: 'Integrante' },
  { value: 'Vice-líder', label: 'Vice-líder' },
  { value: 'Líder', label: 'Líder' },
]

// Papéis na escala (agora são instrumentos específicos)
export const PAPEIS_ESCALA = [
  { value: 'Vocalista', label: 'Vocalista' },
  { value: 'Teclado', label: 'Teclado' },
  { value: 'Violão', label: 'Violão' },
  { value: 'Guitarra', label: 'Guitarra' },
  { value: 'Baixo', label: 'Baixo' },
  { value: 'Bateria', label: 'Bateria' },
  { value: 'Violino', label: 'Violino' },
  { value: 'Violoncelo', label: 'Violoncelo' },
  { value: 'Saxofone', label: 'Saxofone' },
  { value: 'Trompete', label: 'Trompete' },
  { value: 'Outro', label: 'Outro (especificar)' },
  { value: 'Técnico', label: 'Técnico' },
  { value: 'Reserva', label: 'Reserva' },
]
