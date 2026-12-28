"""Bài SQLite. Mọi database đều nằm trong bộ nhớ của tiến trình."""
import argparse
import sqlite3
from contextlib import closing, ExitStack


def count(db):
    return db.execute("SELECT count(*) FROM orders").fetchone()[0]


def add(db, start, n):
    with db:
        db.executemany("INSERT INTO orders(id) VALUES (?)",
                       ((i,) for i in range(start, start + n)))


def khoi_phuc(target, snapshots, at):
    """Copy cả database của mốc đã chọn. Đích là một SQLite trống trong RAM."""
    snapshots[at].backup(target)
    return count(target)


def run(chon, wait):
    with ExitStack() as stack:
        def database():
            return stack.enter_context(closing(sqlite3.connect(':memory:')))

        primary, replica, restored = database(), database(), database()
        snapshots = {0: database(), 20: database()}
        primary.execute('CREATE TABLE orders(id INTEGER PRIMARY KEY)')
        add(primary, 1, 100)
        primary.backup(snapshots[0])
        print('T+00 · Bản A gồm', count(primary), 'đơn')
        add(primary, 101, 20)
        primary.backup(snapshots[20])
        primary.backup(replica)
        print('T+20 · Bản B gồm', count(primary), 'đơn. Replica có', count(replica))
        if wait:
            input('Dự đoán số đơn còn lại trên replica sau đợt đồng bộ tiếp. Nhấn Enter. ')
        with primary:
            primary.execute('DELETE FROM orders')
        primary.backup(replica)
        print('T+25 · Xóa nhầm trong RAM rồi đồng bộ bằng bản sao toàn phần.')
        print('Primary', count(primary), '· Replica', count(replica))
        if wait:
            chon = 0 if input('Khôi phục bản A hay B? [B] ').strip().upper() == 'A' else 20
        n = khoi_phuc(restored, snapshots, chon)
        ok = restored.execute('PRAGMA integrity_check').fetchone()[0] == 'ok'
        print('Số đơn đã khôi phục', n, '· Kiểm tra SQLite', 'OK' if ok else 'LỖI')
        print('Khoảng dữ liệu mất theo kịch bản', 25 - chon, 'phút. Mục tiêu tối đa 5 phút.')
        print('ĐẠT' if ok and n == 120 and 25 - chon <= 5 else 'CHƯA ĐẠT · chọn bản gần hơn trước sự cố.')
        return n, ok


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--moc', type=int, choices=[0, 20])
    args = parser.parse_args()
    run(args.moc, args.moc is None)
