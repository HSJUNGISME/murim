import {it,expect} from 'vitest';
import {createGame} from '../src/engine/game';
import {importFile} from '../src/storage/save';
async function gzip(value:Blob){return new Response(value.stream().pipeThrough(new CompressionStream('gzip'))).blob()}
it('S21-01 압축 생애 저장은 기존 상태 계약으로 검증·복원, 손상 거부',async()=>{const state=createGame('gzip','birth','아이',0,5),e={schemaVersion:2,contentVersion:'2',slotId:'export',worldId:state.worldId,savedAtISO:'2026-11-28',state};const file=new File([await gzip(new Blob([JSON.stringify(e)]))],'murim-save.json.gz');expect(await importFile(file)).toEqual(state);await expect(importFile(new File([new Uint8Array([31,139,3,4])],'bad.gz'))).rejects.toThrow()});
it('S21-02 작은 압축 파일의 과도한 복원 크기도 제한한다',async()=>{const file=new File([await gzip(new Blob([new Uint8Array(65*1024*1024)]))],'large.gz');expect(file.size).toBeLessThan(10*1024*1024);await expect(importFile(file)).rejects.toThrow('64MB')});
