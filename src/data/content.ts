import content from './portfolio.json';
import type {Portfolio} from './portfolio-schema';

export const portfolio: Portfolio = content;
export const {profile, projects} = portfolio;
