console.log('🔍 Teste simples iniciado...');

// Testar se o módulo pode ser carregado
try {
  const { updateSetlistMemberFuncao } = require('./lib/members');
  console.log('✅ Módulo carregado com sucesso');
  console.log('Função disponível:', typeof updateSetlistMemberFuncao);
} catch (error) {
  console.log('❌ Erro ao carregar módulo:');
  console.log('  Mensagem:', error.message);
  console.log('  Stack:', error.stack);
}

// Testar conexão com Supabase
try {
  const { supabase } = require('./lib/supabase');
  console.log('✅ Supabase carregado com sucesso');
  
  // Testar conexão simples
  supabase.from('setlist_members').select('count').limit(1)
    .then(({ data, error }) => {
      if (error) {
        console.log('❌ Erro de conexão:', error.message);
      } else {
        console.log('✅ Conexão com Supabase OK');
      }
    })
    .catch(error => {
      console.log('❌ Erro na promessa:', error.message);
    });
} catch (error) {
  console.log('❌ Erro ao carregar Supabase:');
  console.log('  Mensagem:', error.message);
}