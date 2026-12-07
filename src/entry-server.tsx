import {renderToPipeableStream,renderToString} from 'react-dom/server';
import {PassThrough} from 'node:stream';
import {StaticRouter} from 'react-router';
import App from './App';
import {Provider} from './Store';
import {QualityProvider} from './Quality';
import {ErrorBoundary} from './ProductionUI';
import type {Bike,Settings} from './Experience';
export function render(url:string,snapshot?:{bikes:Bike[];settings:Settings}):Promise<string>{const tree=<StaticRouter location={url}><ErrorBoundary><QualityProvider><Provider snapshot={snapshot}><App/></Provider></QualityProvider></ErrorBoundary></StaticRouter>;return new Promise((resolve,reject)=>{const output=new PassThrough();const timer=setTimeout(()=>{stream.abort();reject(new Error('Rendering timed out'))},15000);output.resume();output.on('end',()=>{clearTimeout(timer);try{resolve(renderToString(tree))}catch(error){reject(error)}});const stream=renderToPipeableStream(tree,{onAllReady(){stream.pipe(output)},onError(error){clearTimeout(timer);reject(error)}})})}
