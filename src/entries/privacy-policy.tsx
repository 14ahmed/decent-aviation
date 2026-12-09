import React from 'react';
import { LegalPage } from '../pages/LegalPage.tsx';
import { mountPage } from './mountPage.tsx';

mountPage('privacy-policy', <LegalPage type="privacy" />);
