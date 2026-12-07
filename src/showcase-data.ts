/** Presentation-only exhibition. Never merged into the owner's saved inventory. */
export type ShowcaseModel = {
  id: string;
  make: string;
  model: string;
  wordmark: string;
  character: string;
  cc: number;
  category: string;
  configuration: string;
  characterTag: string;
  sprite: number;
  image?: string; // Replace with a licensed transparent vehicle photograph when supplied.
};

export const showcaseModels: ShowcaseModel[] = [
  {id:'z900',make:'Kawasaki',model:'Z900',wordmark:'Z900',character:'Street-focused attitude. An unmistakable connection.',cc:948,category:'Naked',configuration:'Inline four',characterTag:'Street expression',sprite:0},
  {id:'cbr600rr',make:'Honda',model:'CBR600RR',wordmark:'CBR600RR',character:'Precision in every line. Purpose in every corner.',cc:599,category:'Supersport',configuration:'Inline four',characterTag:'Focused performance',sprite:1},
  {id:'super-meteor-650',make:'Royal Enfield',model:'Super Meteor 650',wordmark:'SUPER METEOR',character:'A commanding presence. The freedom to take your time.',cc:648,category:'Cruiser',configuration:'Parallel twin',characterTag:'Open-road character',sprite:2},
  {id:'zx10r',make:'Kawasaki',model:'Ninja ZX-10R',wordmark:'ZX-10R',character:'The pursuit of the redline. Pure supersport intent.',cc:998,category:'Supersport',configuration:'Inline four',characterTag:'Track-inspired character',sprite:3},
  {id:'hayabusa',make:'Suzuki',model:'Hayabusa',wordmark:'HAYABUSA',character:'An unmistakable silhouette. An extraordinary presence.',cc:1340,category:'Sport touring',configuration:'Inline four',characterTag:'Grand touring expression',sprite:4},
  {id:'s1000rr',make:'BMW',model:'S1000RR',wordmark:'S1000RR',character:'Mechanical precision. Uncompromising ambition.',cc:999,category:'Supersport',configuration:'Inline four',characterTag:'Performance engineering',sprite:5},
];

export const SHOWCASE_CYCLE_MS = 7800;
export const SHOWCASE_ASSET = '/showcase/motorcycles.png';
