import { ambiente } from './ambiente';
import { criarApp } from './app';

criarApp().listen(ambiente.PORTA, () => {
  console.log(`API no ar na porta ${ambiente.PORTA}`);
});
