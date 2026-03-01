#!/bin/bash
# Скрипт для визуализации структуры базы данных

echo "═══════════════════════════════════════════════════════════════════════════"
echo "                    СТРУКТУРА БАЗЫ ДАННЫХ PostgreSQL"
echo "═══════════════════════════════════════════════════════════════════════════"
echo ""

echo "📊 СПИСОК ВСЕХ ТАБЛИЦ:"
echo "───────────────────────────────────────────────────────────────────────────"
sudo -u postgres psql -d esoft -c "\dt" 2>/dev/null | grep -v "knex_migrations"

echo ""
echo "🔗 ВНЕШНИЕ КЛЮЧИ (Foreign Keys):"
echo "───────────────────────────────────────────────────────────────────────────"
sudo -u postgres psql -d esoft -c "
SELECT 
    tc.table_name as \"Таблица\",
    kcu.column_name as \"Колонка\",
    ccu.table_name as \"Ссылается на\",
    ccu.column_name as \"Колонка в целевой таблице\"
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu 
    ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu 
    ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
ORDER BY tc.table_name, kcu.column_name;
" 2>/dev/null

echo ""
echo "📈 ИНДЕКСЫ:"
echo "───────────────────────────────────────────────────────────────────────────"
sudo -u postgres psql -d esoft -c "
SELECT 
    tablename as \"Таблица\",
    indexname as \"Индекс\",
    indexdef as \"Определение\"
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;
" 2>/dev/null | head -30

echo ""
echo "📋 СТАТИСТИКА ПО ТАБЛИЦАМ:"
echo "───────────────────────────────────────────────────────────────────────────"
sudo -u postgres psql -d esoft -c "
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
" 2>/dev/null
