def get_unique(model, column):
    return [
        row[column]
        for row in list(model.objects.order_by(column).values(column).distinct())
    ]

