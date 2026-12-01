import {config} from '@/config';

/**
 * How every Redis connection reaches the server: the shared client, pub/sub, BullMQ and the task
 * runner (SEC-39).
 *
 * `REDIS_PASSWORD` sends an AUTH token and `REDIS_TLS=true` connects over TLS, for ElastiCache with
 * in-transit encryption and AUTH turned on. Unset, a connection is host and port only, as before,
 * so boxes, Kindredly Personal and the dev stack connect as they always have.
 */
export function redisConnectionOptions(): {host: string; port: number; password?: string; tls?: Record<string, never>} {
  const {host, port, password, tls} = config.redis;
  return {
    host,
    port: Number(port),
    ...(password ? {password} : {}),
    ...(tls ? {tls: {}} : {}),
  };
}
