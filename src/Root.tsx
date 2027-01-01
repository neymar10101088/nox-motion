import { Composition, Folder, getInputProps, type CalculateMetadataFunction } from 'remotion';
import { z } from 'zod';
import script from '../script.json';
import starter from '../starter.json';
import inference from '../examples/inference.json';
import sideJob from '../examples/side-job.json';
import noxZh from '../presets/nox.zh.json';
import noxEn from '../presets/nox.en.json';
import { Film } from './Film';
import { FPS, formats, readScript, sizeFor, themes, type Script } from './engine/schema';
import { planFilm } from './engine/timeline';
import './index.css';

const options = z.object({
  format: z.enum(['script', ...formats]),
  theme: z.enum(['script', ...themes]),
  subtitles: z.boolean(),
  voiceover: z.boolean(),
  music: z.boolean(),
  sfx: z.boolean(),
});
type Options = z.infer<typeof options>;

function createSource(doc: unknown, external = false) {
  // 批渲染从 inputProps 取当前稿件，常规预览使用随文件变更热更新的 JSON。
  const resolveStory = (props: Options): Script => {
    const source = readScript(external ? (getInputProps().story ?? doc) : doc);
    return {
      ...source,
      theme: props.theme === 'script' ? source.theme : props.theme,
      format: props.format === 'script' ? source.format : props.format,
      subtitles: source.subtitles && props.subtitles,
      audio: {
        music: props.music ? source.audio.music : null,
        voiceover: props.voiceover ? source.audio.voiceover : null,
        sfx: props.sfx ? source.audio.sfx : 0,
      },
    };
  };
  const metadata: CalculateMetadataFunction<Options> = ({ props, compositionId }) => {
    const story = resolveStory(props);
    return {
      ...sizeFor(story.format),
      fps: FPS,
      durationInFrames: planFilm(story).frames,
      defaultOutName: `${compositionId}-${story.format}-${story.theme}`,
    };
  };
  const Video = (props: Options) => <Film script={resolveStory(props)} />;
  return { Video, metadata };
}

const main = createSource(script, true);
const chinese = createSource(noxZh);
const english = createSource(noxEn);
const tech = createSource(inference);
const business = createSource(sideJob);
const quick = createSource(starter);

// 保留独立 id 与内联字面量，Remotion Studio 才能直接编辑并保存 Default Props。
export const RemotionRoot = () => (
  <>
    <Composition
      id="Film"
      component={main.Video}
      schema={options}
      calculateMetadata={main.metadata}
      defaultProps={{
        format: 'script' as const,
        theme: 'script' as const,
        subtitles: true,
        voiceover: true,
        music: true,
        sfx: true,
      }}
    />
    <Folder name="Formats">
      <Composition
        id="Vertical"
        component={main.Video}
        schema={options}
        calculateMetadata={main.metadata}
        defaultProps={{
          format: 'vertical',
          theme: 'script',
          subtitles: true,
          voiceover: true,
          music: true,
          sfx: true,
        }}
      />
      <Composition
        id="Horizontal"
        component={main.Video}
        schema={options}
        calculateMetadata={main.metadata}
        defaultProps={{
          format: 'horizontal',
          theme: 'script',
          subtitles: true,
          voiceover: true,
          music: true,
          sfx: true,
        }}
      />
    </Folder>
    <Folder name="NoxMotion">
      <Composition
        id="NoxChinese"
        component={chinese.Video}
        schema={options}
        calculateMetadata={chinese.metadata}
        defaultProps={{
          format: 'script',
          theme: 'script',
          subtitles: true,
          voiceover: true,
          music: true,
          sfx: true,
        }}
      />
      <Composition
        id="NoxEnglish"
        component={english.Video}
        schema={options}
        calculateMetadata={english.metadata}
        defaultProps={{
          format: 'script',
          theme: 'script',
          subtitles: true,
          voiceover: true,
          music: true,
          sfx: true,
        }}
      />
    </Folder>
    <Folder name="Examples">
      <Composition
        id="Inference"
        component={tech.Video}
        schema={options}
        calculateMetadata={tech.metadata}
        defaultProps={{
          format: 'script',
          theme: 'script',
          subtitles: true,
          voiceover: true,
          music: true,
          sfx: true,
        }}
      />
      <Composition
        id="SideJob"
        component={business.Video}
        schema={options}
        calculateMetadata={business.metadata}
        defaultProps={{
          format: 'script',
          theme: 'script',
          subtitles: true,
          voiceover: true,
          music: true,
          sfx: true,
        }}
      />
      <Composition
        id="CyberClean"
        component={tech.Video}
        schema={options}
        calculateMetadata={tech.metadata}
        defaultProps={{
          format: 'vertical',
          theme: 'cyber-clean',
          subtitles: true,
          voiceover: true,
          music: true,
          sfx: true,
        }}
      />
      <Composition
        id="QuickStart"
        component={quick.Video}
        schema={options}
        calculateMetadata={quick.metadata}
        defaultProps={{
          format: 'script',
          theme: 'script',
          subtitles: true,
          voiceover: true,
          music: true,
          sfx: true,
        }}
      />
    </Folder>
  </>
);
