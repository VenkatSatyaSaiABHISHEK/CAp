/**
 * Application types
 */

export type Plant = {
  id: string;
  name: string;
  species: string;
  location: string;
  lastWatered: Date;
  healthStatus: 'healthy' | 'warning' | 'critical';
};

export type User = {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
};
