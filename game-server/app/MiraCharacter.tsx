import {gamePath} from './gamePath';
export default function MiraCharacter({pose='welcome'}:{pose?:'welcome'|'point'|'celebrate'}){
 return <span className="mira-sprite" data-pose={pose} role="img" aria-label={`Mira, your cabinet adviser${pose==='point'?', pointing to your next action':pose==='celebrate'?', acknowledging the recorded action':''}`} style={{backgroundImage:`url("${gamePath('/tutorial/mira-poses.png')}")`}}/>;
}
