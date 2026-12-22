import type {UpgradeDef} from '../types';

export const LOJA: UpgradeDef[] = [
  {id: 'casca', nome: 'Casca grossa', custo: 50, desc: 'Começa cada partida com 1 escudo protetor', categoria: 'sobrevivencia'},
  {id: 'escudo_extra', nome: 'Armadura dupla', custo: 90, desc: '+1 escudo extra no início (acumula com Casca)', categoria: 'sobrevivencia'},
  {id: 'fria', nome: 'Cabeça fria', custo: 60, desc: 'Velocidade máxima mais suave e controlada', categoria: 'sobrevivencia'},
  {id: 'detector', nome: 'Olho de águia', custo: 65, desc: 'Revela maçãs falsas de longe com alerta verde', categoria: 'sobrevivencia'},
  {id: 'ima', nome: 'Ímã de maçãs', custo: 30, desc: 'Atrai maçãs normais e douradas a até 2 células', categoria: 'tesouros'},
  {id: 'ima_moeda', nome: 'Super ímã', custo: 75, desc: 'Atrai moedas automaticamente a até 3 células', categoria: 'tesouros'},
  {id: 'sortuda', nome: 'Sortuda', custo: 40, desc: '+20% de chance de moeda e moedas duram mais', categoria: 'tesouros'},
  {id: 'moeda_dupla', nome: 'Bolso cheio', custo: 85, desc: 'Cada moeda coletada vale 2 moedas', categoria: 'tesouros'},
  {id: 'rastro_brilho', nome: 'Rastro estelar', custo: 55, desc: 'Rastro luminoso colorido atrás da cobra', categoria: 'tesouros'},
];
