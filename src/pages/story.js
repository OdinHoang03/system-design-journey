import React, {useEffect} from 'react';
import Layout from '@theme/Layout';
import useBaseUrl from '@docusaurus/useBaseUrl';
import data from '../data/journey/timeline.json';
import {storyHtml, enhanceSource} from '../journey/storyHtml.mjs';
import '../css/journey.css';

export default function Story() {
  const blogHref = useBaseUrl('/blog/hai-nam-nhin-lai');
  useEffect(() => {
    // eslint-disable-next-line no-new-func
    new Function(enhanceSource)();
  }, []);
  return (
    <Layout
      title="Hơn hai năm nhìn lại"
      description="Trang story cuộn theo mốc thời gian về hành trình làm dự án từ 2021 đến 2026.">
      <div dangerouslySetInnerHTML={{__html: storyHtml(data, {blogHref})}} />
    </Layout>
  );
}
