const { supabase } = require('./lib/supabase');
const { updateSetlistMemberFuncao } = require('./lib/members');

async function testUpdateFunction() {
  try {
    console.log('🔍 Testando função updateSetlistMemberFuncao...');
    
    // Primeiro, buscar um setlist_member existente
    const { data: sampleData, error: fetchError } = await supabase
      .from('setlist_members')
      .select('id, setlist_id, member_id, funcao')
      .limit(1);
    
    if (fetchError) {
      console.log('❌ Erro ao buscar dados de teste:', fetchError.message);
      return;
    }
    
    if (!sampleData || sampleData.length === 0) {
      console.log('⚠️ Nenhum registro encontrado na tabela setlist_members');
      console.log('📋 Crie uma escala com integrantes primeiro para testar');
      return;
    }
    
    const testRecord = sampleData[0];
    console.log('📋 Registro de teste encontrado:');
    console.log('  ID:', testRecord.id);
    console.log('  Setlist ID:', testRecord.setlist_id);
    console.log('  Member ID:', testRecord.member_id);
    console.log('  Função atual:', testRecord.funcao);
    
    // Verificar se há múltiplos registros para este membro nesta escala
    const { data: memberRecords, error: checkError } = await supabase
      .from('setlist_members')
      .select('id, papel, funcao')
      .eq('setlist_id', testRecord.setlist_id)
      .eq('member_id', testRecord.member_id);
    
    if (checkError) {
      console.log('❌ Erro ao verificar registros do membro:', checkError.message);
    } else {
      console.log('📊 Registros deste membro nesta escala:', memberRecords.length);
      memberRecords.forEach((record, index) => {
        console.log(`  ${index + 1}. ID: ${record.id}, Papel: ${record.papel}, Função: ${record.funcao}`);
      });
    }
    
    // Testar atualização
    const novaFuncao = testRecord.funcao === 'Integrante' ? 'Vice-líder' : 'Integrante';
    console.log('\n🔄 Testando atualização para:', novaFuncao);
    
    try {
      const resultado = await updateSetlistMemberFuncao(testRecord.id, novaFuncao);
      
      if (resultado) {
        console.log('✅ Sucesso! Registro atualizado:');
        console.log('  Nova função:', resultado.funcao);
      } else {
        console.log('⚠️ Nenhum dado retornado, mas pode ter funcionado');
      }
      
      // Verificar se todos os registros foram atualizados
      const { data: updatedData, error: verifyError } = await supabase
        .from('setlist_members')
        .select('id, funcao')
        .eq('setlist_id', testRecord.setlist_id)
        .eq('member_id', testRecord.member_id);
      
      if (verifyError) {
        console.log('❌ Erro ao verificar atualização:', verifyError.message);
      } else {
        console.log('\n📊 Verificação de consistência:');
        console.log('  Total de registros deste membro nesta escala:', updatedData.length);
        const todasMesmaFuncao = updatedData.every(r => r.funcao === novaFuncao);
        console.log('  Todas com a mesma função?', todasMesmaFuncao ? '✅ Sim' : '❌ Não');
        
        if (!todasMesmaFuncao) {
          console.log('  Funções encontradas:', updatedData.map(r => r.funcao));
        }
      }
      
    } catch (error) {
      console.log('❌ Erro na função updateSetlistMemberFuncao:', error.message);
      console.log('🔧 Detalhes do erro:', error);
    }
    
  } catch (error) {
    console.log('❌ Erro geral:', error.message);
  }
}

testUpdateFunction();