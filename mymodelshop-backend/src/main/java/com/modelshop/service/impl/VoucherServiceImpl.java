package com.modelshop.service.impl;

import com.modelshop.entity.Voucher;
import com.modelshop.exception.ResourceNotFoundException;
import com.modelshop.repository.VoucherRepository;
import com.modelshop.service.VoucherService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VoucherServiceImpl implements VoucherService {

    @Autowired
    private VoucherRepository voucherRepository;

    @Override
    public List<Voucher> getAllVouchers() {
        return voucherRepository.findAll();
    }

    @Override
    public Voucher getVoucherById(Long id) {
        return voucherRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Voucher not found with id: " + id));
    }

    @Override
    public Voucher getVoucherByCode(String code) {
        return voucherRepository.findByCode(code.toUpperCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Voucher not found with code: " + code));
    }

    @Override
    public Voucher createVoucher(Voucher voucher) {
        voucher.setCode(voucher.getCode().toUpperCase().trim());
        if (voucher.getActive() == null) {
            voucher.setActive(true);
        }
        if (voucher.getDiscountType() == null) {
            voucher.setDiscountType("FLAT");
        }
        return voucherRepository.save(voucher);
    }

    @Override
    public void deleteVoucher(Long id) {
        Voucher voucher = getVoucherById(id);
        voucherRepository.delete(voucher);
    }
}
