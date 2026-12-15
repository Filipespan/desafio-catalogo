import { ambiente } from './ambiente';
import { criarApp } from './app';

criarApp().listen(ambiente.PORTA, () => {
  console.log(`API no ar em http://localhost:${ambiente.PORTA}/api`);
});
