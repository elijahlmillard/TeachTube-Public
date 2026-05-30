import * as React from 'react';
import * as ReactDom from 'react-dom';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import TeachTubeAdmin from './components/TeachTubeAdmin';

export interface ITeachTubeAdminWebPartProps {}

export default class TeachTubeAdminWebPart extends BaseClientSideWebPart<ITeachTubeAdminWebPartProps> {

  protected onInit(): Promise<void> {
    return fetch(
      `${this.context.pageContext.web.absoluteUrl.split('/sites/')[0]}/sites/kcpsapps/_api/web/GetStorageEntity('dataverseUrl')`,
      { headers: { 'Accept': 'application/json;odata=verbose' } }
    )
      .then(r => r.json())
      .then((data: any) => {
        const url = data?.d?.Value || '';
        (window as any).__TeachTubeConfig = { dataverseUrl: url };
      })
      .catch(() => {
        (window as any).__TeachTubeConfig = { dataverseUrl: '' };
      });
  }

  public render(): void {
    const element = React.createElement(TeachTubeAdmin, {
      context: this.context
    });
    ReactDom.render(element, this.domElement);
  }

  protected onDispose(): void {
    ReactDom.unmountComponentAtNode(this.domElement);
  }
}