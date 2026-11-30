import { Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import {
  RouterStateSnapshot,
  TitleStrategy
} from '@angular/router';

const APP_NAME = 'APIM Self Service Portal';

@Injectable()
export class AppTitleStrategy extends TitleStrategy {

  constructor(private readonly title: Title) {
    super();
  }

  override updateTitle(routerState: RouterStateSnapshot): void {
    const pageTitle = this.buildTitle(routerState);
    this.title.setTitle(
      pageTitle ? `${pageTitle} - ${APP_NAME}` : APP_NAME
    );
  }
}
